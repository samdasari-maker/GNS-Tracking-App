const logger = require('../utils/logger');
const { getDatabase } = require('../config/database');

const activeTracks = {};

function processTelemetry(payload, soldierService, io) {
  const { deviceId, telemetry, diagnostics, status } = payload;

  if (!deviceId) {
    logger.warn('Telemetry missing deviceId');
    return;
  }

  const soldier = soldierService.updateSoldier(payload);

  if (soldier && telemetry && telemetry.lat != null && telemetry.lon != null) {
    recordTrackPoint(deviceId, telemetry.lat, telemetry.lon);
  }

  if (diagnostics && diagnostics.batteryPct != null && diagnostics.batteryPct <= 20) {
    logger.warn(`Low battery ${deviceId}: ${diagnostics.batteryPct}%`);
    io.emit('low_battery_alert', { deviceId, battery: diagnostics.batteryPct });
  }

  logger.debug(`Telemetry ${deviceId}`, {
    lat: telemetry?.lat,
    lon: telemetry?.lon,
    battery: diagnostics?.batteryPct,
    status,
  });
}

async function recordTrackPoint(deviceId, lat, lon) {
  try {
    const db = getDatabase();
    if (!db) return;

    if (!activeTracks[deviceId]) {
      const result = await db.run(
        `INSERT INTO tracks (name, createdAt) VALUES (?, datetime('now'))`,
        `Track_${deviceId}_${Date.now()}`
      );
      activeTracks[deviceId] = result.lastID;
    }

    await db.run(
      `INSERT INTO trackpoints (trackId, latitude, longitude, timestamp) VALUES (?, ?, ?, datetime('now'))`,
      activeTracks[deviceId],
      lat,
      lon
    );
  } catch (err) {
    logger.error('Failed to record track point', err.message);
  }
}

async function getTracks() {
  const db = getDatabase();
  if (!db) return [];
  return db.all('SELECT * FROM tracks ORDER BY createdAt DESC');
}

async function getTrackPoints(trackId) {
  const db = getDatabase();
  if (!db) return [];
  return db.all(
    'SELECT * FROM trackpoints WHERE trackId = ? ORDER BY timestamp ASC',
    trackId
  );
}

module.exports = { processTelemetry, getTracks, getTrackPoints };
