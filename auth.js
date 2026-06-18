// src/auth.js
'use strict';

const jwt    = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { JWT_SECRET, JWT_EXPIRY } = require('./config');
const logger = require('./logger');

// ─── In-memory user store (swap for DB in production) ─────────────────────────
const users = new Map(); // username → { id, username, passwordHash, createdAt }

// Pre-seed demo users
(async () => {
  const demos = [
    { username: 'alice', password: 'alice123' },
    { username: 'bob',   password: 'bob123'   },
    { username: 'carol', password: 'carol123' },
  ];
  for (const d of demos) {
    const hash = await bcrypt.hash(d.password, 10);
    users.set(d.username, { id: uuidv4(), username: d.username, passwordHash: hash, createdAt: new Date() });
  }
  logger.info('Demo users seeded', { count: demos.length });
})();

// ─── Core helpers ──────────────────────────────────────────────────────────────
function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRY });
}

function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET); // throws on invalid/expired
}

async function register(username, password) {
  if (!username || username.length < 2 || username.length > 24)
    throw Object.assign(new Error('Username must be 2–24 characters'), { status: 400 });
  if (!/^[a-zA-Z0-9_]+$/.test(username))
    throw Object.assign(new Error('Username: letters, numbers, underscores only'), { status: 400 });
  if (!password || password.length < 6)
    throw Object.assign(new Error('Password must be at least 6 characters'), { status: 400 });
  if (users.has(username.toLowerCase()))
    throw Object.assign(new Error('Username already taken'), { status: 409 });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = { id: uuidv4(), username, passwordHash, createdAt: new Date() };
  users.set(username.toLowerCase(), user);
  logger.info('User registered', { username });
  return user;
}

async function login(username, password) {
  const user = users.get(username.toLowerCase());
  if (!user) throw Object.assign(new Error('Invalid credentials'), { status: 401 });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw Object.assign(new Error('Invalid credentials'), { status: 401 });

  return user;
}

// ─── Express middleware ────────────────────────────────────────────────────────
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token  = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try {
    req.user = verifyToken(token);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// ─── WebSocket token extraction ────────────────────────────────────────────────
// Clients send token as ?token=... query param on the WS upgrade request
function authenticateWs(req) {
  const url   = new URL(req.url, 'http://localhost');
  const token = url.searchParams.get('token');
  if (!token) throw new Error('No token');
  return verifyToken(token); // throws if invalid
}

module.exports = { register, login, signToken, requireAuth, authenticateWs };
