// src/routes/auth.js
'use strict';

const express = require('express');
const { register, login, signToken, requireAuth } = require('../auth');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user  = await register(username, password);
    const token = signToken({ id: user.id, username: user.username });
    res.status(201).json({ token, userId: user.id, username: user.username });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user  = await login(username, password);
    const token = signToken({ id: user.id, username: user.username });
    res.json({ token, userId: user.id, username: user.username });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// Validate a token and return the user info
router.get('/me', requireAuth, (req, res) => {
  res.json({ userId: req.user.id, username: req.user.username });
});

module.exports = router;
