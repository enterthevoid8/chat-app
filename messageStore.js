// src/messageStore.js
'use strict';

const { MAX_HISTORY_PER_ROOM } = require('./config');

/**
 * Ring-buffer message store per room.
 * Keeps the most recent MAX_HISTORY_PER_ROOM messages per room.
 * Swap this for Redis / Postgres in production.
 */
class MessageStore {
  constructor() {
    this._rooms = new Map(); // roomId → Message[]
  }

  // Append a message; trim if over cap
  add(roomId, message) {
    if (!this._rooms.has(roomId)) this._rooms.set(roomId, []);
    const history = this._rooms.get(roomId);
    history.push(message);
    if (history.length > MAX_HISTORY_PER_ROOM) history.shift();
  }

  // Return the last `limit` messages for a room
  get(roomId, limit = 50) {
    const history = this._rooms.get(roomId) || [];
    return history.slice(-Math.min(limit, MAX_HISTORY_PER_ROOM));
  }

  // Total messages stored across all rooms
  stats() {
    let total = 0;
    for (const msgs of this._rooms.values()) total += msgs.length;
    return { rooms: this._rooms.size, messages: total };
  }
}

module.exports = new MessageStore(); // singleton
