# RELAY — Production Chat App

Real-time chat built with Node.js, WebSockets, and JWT auth.

## Quick start

```bash
npm install
node server.js
# → http://localhost:3000
```

Demo users: `alice / alice123` · `bob / bob123` · `carol / carol123`

---

## Architecture

```
server.js                   Entry point, HTTP + WS server, graceful shutdown
src/
  config.js                 All tuneable constants
  logger.js                 Structured JSON logger (stdout/stderr)
  auth.js                   bcrypt hashing, JWT sign/verify, Express middleware
  messageStore.js           Ring-buffer message history per room
  roomManager.js            Room CRUD, in-memory
  rateLimiter.js            Sliding-window per-user rate limiter
  wsHandler.js              WebSocket engine (join/leave/message/typing/heartbeat)
  routes/
    auth.js                 POST /api/auth/register|login, GET /api/auth/me
    rooms.js                GET|POST /api/rooms, GET /api/rooms/:id/history
public/
  index.html                Single-file SPA (login, sidebar, chat, members)
```

## Production features

| Feature | Implementation |
|---|---|
| Authentication | JWT (HS256), bcrypt passwords, WS token via query param |
| Rate limiting | Sliding-window, 20 msgs / 10 s per user |
| Heartbeat | Ping/pong every 30 s, terminate dead sockets |
| Reconnection | Client exponential back-off (1 s → 30 s cap) |
| Message history | Ring-buffer, 200 msgs/room cap |
| Typing indicators | Auto-clear after 4 s inactivity |
| Graceful shutdown | SIGTERM/SIGINT drain → `server.close()` with 10 s force-exit |
| Structured logging | JSON to stdout/stderr, `LOG_LEVEL` env var |
| Input validation | Length caps, sanitisation, XSS-safe rendering |
| Error handling | `uncaughtException` + `unhandledRejection` handlers |

## Environment variables

| Variable | Default | Notes |
|---|---|---|
| `PORT` | `3000` | HTTP port |
| `JWT_SECRET` | *(insecure default)* | **Change in production** |
| `LOG_LEVEL` | `info` | `debug` · `info` · `warn` · `error` |

## Swapping in-memory stores for production

| Component | Swap with |
|---|---|
| `messageStore.js` | Redis lists / Postgres `messages` table |
| `roomManager.js` | Postgres `rooms` table |
| `auth.js` user store | Postgres `users` table |
| Rate limiter | Redis sliding-window (lua script) |

## WebSocket protocol

All frames are JSON. Client → server:

```jsonc
{ "type": "join",    "roomId": "..." }
{ "type": "leave",   "roomId": "..." }
{ "type": "message", "roomId": "...", "text": "Hello" }
{ "type": "typing",  "roomId": "...", "isTyping": true }
{ "type": "ping" }
```

Server → client:

```jsonc
{ "type": "welcome",  "userId": "...", "username": "...", "rooms": [...] }
{ "type": "joined",   "roomId": "...", "room": {...}, "members": [...] }
{ "type": "history",  "roomId": "...", "messages": [...] }
{ "type": "message",  "message": { "id", "roomId", "userId", "username", "text", "createdAt" } }
{ "type": "presence", "roomId": "...", "event": "joined"|"left", "username": "...", "members": [...] }
{ "type": "typing",   "roomId": "...", "userId": "...", "username": "...", "isTyping": true|false }
{ "type": "error",    "message": "..." }
{ "type": "pong",     "ts": 1234567890 }
```
