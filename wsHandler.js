// src/wsHandler.js
'use strict';

const { v4: uuidv4 } = require('uuid');
const { authenticateWs }     = require('./auth');
const messageStore           = require('./messageStore');
const roomManager            = require('./roomManager');
const rateLimiter            = require('./rateLimiter');
const logger                 = require('./logger');
const { WS_HEARTBEAT_MS, MAX_MESSAGE_LENGTH, TYPING_TIMEOUT_MS } = require('./config');

// ─── Connection registry ────────────────────────────────────────────────────────
// clients: Map<ws, ClientState>
// rooms:   Map<roomId, Set<ws>>
const clients = new Map();
const rooms   = new Map();

// ─── Helpers ───────────────────────────────────────────────────────────────────
const READY = 1; // ws.OPEN
const send  = (ws, payload) => {
  if (ws.readyState !== READY) return;
  ws.send(JSON.stringify(payload));
};

function broadcast(roomId, payload, exceptWs = null) {
  const members = rooms.get(roomId);
  if (!members) return;
  const data = JSON.stringify(payload);
  for (const ws of members) {
    if (ws !== exceptWs && ws.readyState === READY) ws.send(data);
  }
}

function roomPresence(roomId) {
  const members = rooms.get(roomId) || new Set();
  return [...members]
    .map(ws => clients.get(ws))
    .filter(Boolean)
    .map(c => ({ userId: c.userId, username: c.username }));
}

function joinRoom(ws, roomId) {
  const client = clients.get(ws);
  if (!client) return;
  if (client.rooms.has(roomId)) return; // already in

  const room = roomManager.get(roomId);
  if (!room) return send(ws, { type: 'error', message: 'Room not found' });

  if (!rooms.has(roomId)) rooms.set(roomId, new Set());
  rooms.get(roomId).add(ws);
  client.rooms.add(roomId);

  // Send history
  const history = messageStore.get(roomId, 50);
  send(ws, { type: 'history', roomId, messages: history });

  // Notify room
  broadcast(roomId, {
    type:     'presence',
    roomId,
    event:    'joined',
    userId:   client.userId,
    username: client.username,
    members:  roomPresence(roomId),
  }, ws);

  // Confirm to joiner
  send(ws, {
    type:    'joined',
    roomId,
    room,
    members: roomPresence(roomId),
  });

  logger.debug('User joined room', { user: client.username, room: room.name });
}

function leaveRoom(ws, roomId) {
  const client = clients.get(ws);
  if (!client) return;
  if (!client.rooms.has(roomId)) return;

  rooms.get(roomId)?.delete(ws);
  client.rooms.delete(roomId);
  clearTyping(ws, roomId);

  broadcast(roomId, {
    type:     'presence',
    roomId,
    event:    'left',
    userId:   client.userId,
    username: client.username,
    members:  roomPresence(roomId),
  });
}

// ─── Typing indicators ─────────────────────────────────────────────────────────
// typingTimers: Map<`${userId}:${roomId}`, timeoutId>
const typingTimers = new Map();

function setTyping(ws, roomId, isTyping) {
  const client = clients.get(ws);
  if (!client || !client.rooms.has(roomId)) return;

  const key = `${client.userId}:${roomId}`;

  if (isTyping) {
    clearTimeout(typingTimers.get(key));
    typingTimers.set(key, setTimeout(() => stopTyping(ws, roomId), TYPING_TIMEOUT_MS));
    broadcast(roomId, {
      type: 'typing', roomId,
      userId: client.userId, username: client.username, isTyping: true,
    }, ws);
  } else {
    stopTyping(ws, roomId);
  }
}

function stopTyping(ws, roomId) {
  const client = clients.get(ws);
  if (!client) return;
  const key = `${client.userId}:${roomId}`;
  clearTimeout(typingTimers.get(key));
  typingTimers.delete(key);
  broadcast(roomId, {
    type: 'typing', roomId,
    userId: client.userId, username: client.username, isTyping: false,
  }, ws);
}

function clearTyping(ws, roomId) {
  const client = clients.get(ws);
  if (!client) return;
  const key = `${client.userId}:${roomId}`;
  clearTimeout(typingTimers.get(key));
  typingTimers.delete(key);
}

// ─── Message dispatch ──────────────────────────────────────────────────────────
const handlers = {
  join({ ws, data }) {
    if (!data.roomId) return send(ws, { type: 'error', message: 'roomId required' });
    joinRoom(ws, data.roomId);
  },

  leave({ ws, data }) {
    if (!data.roomId) return send(ws, { type: 'error', message: 'roomId required' });
    leaveRoom(ws, data.roomId);
  },

  message({ ws, client, data }) {
    const { roomId, text } = data;

    if (!roomId || !text?.trim())
      return send(ws, { type: 'error', message: 'roomId and text required' });
    if (!client.rooms.has(roomId))
      return send(ws, { type: 'error', message: 'Join the room first' });
    if (text.length > MAX_MESSAGE_LENGTH)
      return send(ws, { type: 'error', message: `Max ${MAX_MESSAGE_LENGTH} characters` });

    // Rate limit
    if (!rateLimiter.check(client.userId)) {
      return send(ws, { type: 'error', message: 'Slow down — you are sending too fast' });
    }

    // Clear typing on message send
    clearTyping(ws, roomId);

    const msg = {
      id:        uuidv4(),
      roomId,
      userId:    client.userId,
      username:  client.username,
      text:      text.trim(),
      createdAt: new Date().toISOString(),
    };

    messageStore.add(roomId, msg);

    // Echo to sender + broadcast to room
    send(ws, { type: 'message', message: { ...msg, self: true } });
    broadcast(roomId, { type: 'message', message: msg }, ws);

    logger.debug('Message sent', { user: client.username, room: roomId, len: msg.text.length });
  },

  typing({ ws, data }) {
    if (!data.roomId) return;
    setTyping(ws, data.roomId, !!data.isTyping);
  },

  ping({ ws }) {
    send(ws, { type: 'pong', ts: Date.now() });
  },
};

// ─── Main connection handler ───────────────────────────────────────────────────
function handleConnection(ws, req) {
  // Authenticate
  let user;
  try {
    user = authenticateWs(req);
  } catch {
    ws.close(4001, 'Unauthorized');
    return;
  }

  const client = {
    userId:   user.id,
    username: user.username,
    rooms:    new Set(),
    alive:    true,
    connectedAt: Date.now(),
  };
  clients.set(ws, client);

  logger.info('WS connected', { user: user.username });

  // Send welcome + room list
  send(ws, {
    type:  'welcome',
    userId:   user.id,
    username: user.username,
    rooms: roomManager.list(),
  });

  // ── Heartbeat ──
  ws.on('pong', () => { client.alive = true; });

  // ── Incoming messages ──
  ws.on('message', (raw) => {
    let data;
    try { data = JSON.parse(raw); } catch {
      return send(ws, { type: 'error', message: 'Invalid JSON' });
    }

    const handler = handlers[data.type];
    if (!handler) return send(ws, { type: 'error', message: `Unknown type: ${data.type}` });

    try {
      handler({ ws, client, data });
    } catch (err) {
      logger.error('Handler error', { err: err.message, type: data.type });
      send(ws, { type: 'error', message: 'Server error' });
    }
  });

  // ── Disconnect cleanup ──
  ws.on('close', () => {
    logger.info('WS disconnected', { user: client.username });
    for (const roomId of client.rooms) leaveRoom(ws, roomId);
    clients.delete(ws);
  });

  ws.on('error', (err) => {
    logger.error('WS error', { user: client.username, err: err.message });
  });
}

// ─── Heartbeat interval — prune dead connections ───────────────────────────────
function startHeartbeat(wss) {
  const interval = setInterval(() => {
    for (const [ws, client] of clients) {
      if (!client.alive) {
        logger.warn('Terminating dead connection', { user: client.username });
        ws.terminate();
        clients.delete(ws);
        continue;
      }
      client.alive = false;
      ws.ping();
    }
  }, WS_HEARTBEAT_MS);

  wss.on('close', () => clearInterval(interval));
}

// ─── Stats ─────────────────────────────────────────────────────────────────────
function getStats() {
  return {
    connections: clients.size,
    rooms:       rooms.size,
    messages:    messageStore.stats(),
  };
}

module.exports = { handleConnection, startHeartbeat, getStats };
