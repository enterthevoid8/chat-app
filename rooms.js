// src/routes/rooms.js
'use strict';

const express     = require('express');
const roomManager = require('../roomManager');
const messageStore = require('../messageStore');
const { requireAuth } = require('../auth');

const router = express.Router();

// GET /api/rooms — list all rooms
router.get('/', requireAuth, (req, res) => {
  res.json(roomManager.list());
});

// POST /api/rooms — create a room
router.post('/', requireAuth, (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || name.length < 2 || name.length > 32)
      return res.status(400).json({ error: 'Room name must be 2–32 characters' });

    const room = roomManager.create(name, description || '', req.user.username);
    res.status(201).json(room);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// GET /api/rooms/:id/history — fetch message history
router.get('/:id/history', requireAuth, (req, res) => {
  if (!roomManager.exists(req.params.id))
    return res.status(404).json({ error: 'Room not found' });

  const limit    = Math.min(parseInt(req.query.limit || '50'), 200);
  const messages = messageStore.get(req.params.id, limit);
  res.json(messages);
});

module.exports = router;
