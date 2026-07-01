const { getDatabase } = require('../config/database');

async function getRoutes(req, res) {
  try {
    const db = getDatabase();
    const routes = await db.all('SELECT * FROM routes ORDER BY createdAt DESC');
    for (const route of routes) {
      route.waypoints = await db.all(
        `SELECT w.*, rp.sequence FROM routepoints rp
         JOIN waypoints w ON w.id = rp.waypointId
         WHERE rp.routeId = ? ORDER BY rp.sequence ASC`,
        route.id
      );
    }
    res.json(routes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function createRoute(req, res) {
  try {
    const { name, waypointIds } = req.body;
    if (!name) return res.status(400).json({ error: 'name required' });
    const db = getDatabase();
    const result = await db.run('INSERT INTO routes (name) VALUES (?)', name);
    const routeId = result.lastID;

    if (Array.isArray(waypointIds)) {
      for (let i = 0; i < waypointIds.length; i++) {
        await db.run(
          'INSERT INTO routepoints (routeId, waypointId, sequence) VALUES (?, ?, ?)',
          routeId, waypointIds[i], i
        );
      }
    }
    res.status(201).json({ id: routeId, name });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function deleteRoute(req, res) {
  try {
    const db = getDatabase();
    await db.run('DELETE FROM routepoints WHERE routeId = ?', req.params.id);
    await db.run('DELETE FROM routes WHERE id = ?', req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { getRoutes, createRoute, deleteRoute };
