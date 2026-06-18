// src/roomManager.js
'use strict';

const { v4: uuidv4 } = require('uuid');
const logger = require('./logger');

/**
 * Manages chat rooms.
 * In production, back this with a DB and add persistence.
 */
class RoomManager {
  constructor() {
    this._rooms = new Map(); // roomId → Room
    this._seed();
  }

  _seed() {
    const defaults = [
      { name: 'general',   description: 'General conversation' },
      { name: 'tech',      description: 'Tech talk & code' },
      { name: 'random',    description: 'Anything goes' },
    ];
    defaults.forEach(r => this.create(r.name, r.description, 'system'));
  }

  create(name, description = '', createdBy = 'system') {
    // Enforce unique names
    for (const r of this._rooms.values()) {
      if (r.name.toLowerCase() === name.toLowerCase()) {
        throw Object.assign(new Error(`Room "${name}" already exists`), { status: 409 });
      }
    }
    const room = {
      id:          uuidv4(),
      name:        name.trim().toLowerCase().replace(/\s+/g, '-'),
      description: description.trim(),
      createdBy,
      createdAt:   new Date().toISOString(),
    };
    this._rooms.set(room.id, room);
    logger.info('Room created', { room: room.name, id: room.id });
    return room;
  }

  get(id)      { return this._rooms.get(id) || null; }
  getByName(n) { return [...this._rooms.values()].find(r => r.name === n.toLowerCase()) || null; }
  list()       { return [...this._rooms.values()]; }
  exists(id)   { return this._rooms.has(id); }
}

module.exports = new RoomManager();
