// src/rateLimiter.js
'use strict';

const { RATE_LIMIT } = require('./config');

/**
 * Sliding-window rate limiter keyed by userId.
 * Returns true if the user is within limits, false if throttled.
 */
class RateLimiter {
  constructor({ windowMs, maxMessages } = RATE_LIMIT) {
    this._window = windowMs;
    this._max    = maxMessages;
    this._users  = new Map(); // userId → number[] (timestamps)
  }

  check(userId) {
    const now  = Date.now();
    const cutoff = now - this._window;

    if (!this._users.has(userId)) this._users.set(userId, []);
    const timestamps = this._users.get(userId);

    // Drop timestamps outside the window
    while (timestamps.length && timestamps[0] < cutoff) timestamps.shift();

    if (timestamps.length >= this._max) return false; // throttled

    timestamps.push(now);
    return true;
  }

  // Clean up stale entries periodically
  prune() {
    const cutoff = Date.now() - this._window;
    for (const [id, ts] of this._users) {
      if (!ts.length || ts[ts.length - 1] < cutoff) this._users.delete(id);
    }
  }
}

const limiter = new RateLimiter();
setInterval(() => limiter.prune(), 60_000).unref();

module.exports = limiter;
