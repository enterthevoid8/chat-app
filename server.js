// server.js — production chat server
'use strict';

const http    = require('http');
const path    = require('path');
const express = require('express');
const { WebSocketServer } = require('ws');

const { PORT }                          = require('./src/config');
const logger                            = require('./src/logger');
const { handleConnection, startHeartbeat, getStats } = require('./src/wsHandler');
const authRoutes                        = require('./src/routes/auth');
const roomRoutes                        = require('./src/routes/rooms');

// ─── Express app ───────────────────────────────────────────────────────────────
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Simple request logger
app.use((req, _res, next) => {
  logger.debug('HTTP', { method: req.method, url: req.url });
  next();
});

// ─── API routes ────────────────────────────────────────────────────────────────
app.use('/api/auth',  authRoutes);
app.use('/api/rooms', roomRoutes);

app.get('/api/stats', (_req, res) => res.json(getStats()));

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok', uptime: process.uptime() }));

// SPA fallback
app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

// ─── HTTP + WebSocket server ───────────────────────────────────────────────────
const server = http.createServer(app);
const wss    = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', handleConnection);
startHeartbeat(wss);

wss.on('error', (err) => logger.error('WSS error', { err: err.message }));

// ─── Start ────────────────────────────────────────────────────────────────────
server.listen(PORT, () => {
  logger.info('Chat server started', { port: PORT, url: `http://localhost:${PORT}` });
});

// ─── Graceful shutdown ────────────────────────────────────────────────────────
function shutdown(signal) {
  logger.info('Shutting down', { signal });

  // Stop accepting new connections
  wss.close(() => logger.info('WS server closed'));

  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });

  // Force-exit if graceful shutdown takes too long
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10_000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT',  () => shutdown('SIGINT'));

process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception', { err: err.message, stack: err.stack });
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection', { reason: String(reason) });
});
