const bcrypt = require('bcryptjs');
const { signToken } = require('../utils/jwt');
const { getDatabase } = require('../config/database');

async function register(req, res) {
  try {
    const { username, password, displayName, deviceId } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    const db = getDatabase();
    const existing = await db.get('SELECT id FROM users WHERE username = ?', username);
    if (existing) {
      return res.status(409).json({ error: 'Username already exists' });
    }

    const hash = await bcrypt.hash(password, 10);
    const result = await db.run(
      'INSERT INTO users (username, password, displayName, deviceId) VALUES (?, ?, ?, ?)',
      username, hash, displayName || username, deviceId || null
    );

    const token = signToken({ id: result.lastID, username, role: 'user' });
    res.status(201).json({
      token, user: { id: result.lastID, username, displayName: displayName || username, deviceId },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function login(req, res) {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    const db = getDatabase();
    const user = await db.get('SELECT * FROM users WHERE username = ?', username);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = signToken({ id: user.id, username: user.username, role: user.role });
    res.json({
      token,
      user: { id: user.id, username: user.username, displayName: user.displayName, deviceId: user.deviceId, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function getProfile(req, res) {
  try {
    const db = getDatabase();
    const user = await db.get('SELECT id, username, displayName, deviceId, role FROM users WHERE id = ?', req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { register, login, getProfile };
