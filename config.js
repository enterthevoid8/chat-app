// src/config.js
'use strict';

module.exports = {
  PORT:              process.env.PORT        || 3000,
  JWT_SECRET:        process.env.JWT_SECRET  || 'change-me-in-production-use-a-long-random-secret',
  JWT_EXPIRY:        '24h',

  // WebSocket heartbeat — detect dead connections
  WS_HEARTBEAT_MS:   30_000,

  // Per-user message rate limit
  RATE_LIMIT: {
    windowMs:  10_000,   // 10-second window
    maxMessages: 20,     // max messages per window
  },

  // Message history kept per room (ring-buffer cap)
  MAX_HISTORY_PER_ROOM: 200,

  // Maximum message length (characters)
  MAX_MESSAGE_LENGTH: 2000,

  // Typing indicator auto-clears after this many ms with no update
  TYPING_TIMEOUT_MS: 4_000,
};
