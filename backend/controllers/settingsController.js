const { getDatabase } = require('../config/database');

async function getSettings(req, res) {
  try {
    const db = getDatabase();
    const rows = await db.all('SELECT * FROM settings LIMIT 1');
    res.json(rows[0] || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function updateSettings(req, res) {
  try {
    const { mapTheme, units, voiceNavigation, offlineMaps } = req.body;
    const db = getDatabase();
    const existing = await db.all('SELECT id FROM settings LIMIT 1');

    if (existing.length > 0) {
      await db.run(
        `UPDATE settings SET mapTheme = ?, units = ?, voiceNavigation = ?, offlineMaps = ? WHERE id = ?`,
        mapTheme ?? null, units ?? null, voiceNavigation ? 1 : 0, offlineMaps ? 1 : 0, existing[0].id
      );
    } else {
      await db.run(
        `INSERT INTO settings (mapTheme, units, voiceNavigation, offlineMaps) VALUES (?, ?, ?, ?)`,
        mapTheme ?? null, units ?? null, voiceNavigation ? 1 : 0, offlineMaps ? 1 : 0
      );
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { getSettings, updateSettings };
