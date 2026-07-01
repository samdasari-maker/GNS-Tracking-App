const { getDatabase } = require('../config/database');

async function getWaypoints(req, res) {
  try {
    const db = getDatabase();
    const waypoints = await db.all('SELECT * FROM waypoints ORDER BY name ASC');
    res.json(waypoints);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function createWaypoint(req, res) {
  try {
    const { name, latitude, longitude, altitude } = req.body;
    if (!name || latitude == null || longitude == null) {
      return res.status(400).json({ error: 'name, latitude, longitude required' });
    }
    const db = getDatabase();
    const result = await db.run(
      'INSERT INTO waypoints (name, latitude, longitude, altitude) VALUES (?, ?, ?, ?)',
      name, latitude, longitude, altitude ?? null
    );
    res.status(201).json({ id: result.lastID, name, latitude, longitude, altitude });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function updateWaypoint(req, res) {
  try {
    const { id } = req.params;
    const { name, latitude, longitude, altitude } = req.body;
    const db = getDatabase();
    await db.run(
      'UPDATE waypoints SET name = ?, latitude = ?, longitude = ?, altitude = ? WHERE id = ?',
      name, latitude, longitude, altitude, id
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function deleteWaypoint(req, res) {
  try {
    const db = getDatabase();
    await db.run('DELETE FROM waypoints WHERE id = ?', req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { getWaypoints, createWaypoint, updateWaypoint, deleteWaypoint };
