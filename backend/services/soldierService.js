const { getDatabase } = require('../config/database');
const logger = require('../utils/logger');

const soldiers = {};

function updateSoldier(payload) {
  const { deviceId, telemetry, diagnostics, status } = payload;
  if (!deviceId) return null;

  const existing = soldiers[deviceId] || {};
  const now = Date.now();

  soldiers[deviceId] = {
    deviceId,
    telemetry: telemetry || existing.telemetry || null,
    diagnostics: diagnostics || existing.diagnostics || null,
    status: status || existing.status || 'ONLINE',
    lastSeen: now,
  };

  updateDatabase(deviceId, soldiers[deviceId]);

  return soldiers[deviceId];
}

function getSoldier(deviceId) {
  return soldiers[deviceId] || null;
}

function getAllSoldiers() {
  return { ...soldiers };
}

function getOnlineSoldiers() {
  const now = Date.now();
  const result = {};
  for (const [id, s] of Object.entries(soldiers)) {
    if (now - s.lastSeen < 15000) {
      result[id] = s;
    }
  }
  return result;
}

function markOffline(deviceId) {
  if (soldiers[deviceId]) {
    soldiers[deviceId].status = 'OFFLINE';
    updateDatabase(deviceId, soldiers[deviceId]);
  }
}

function checkStaleSoldiers(io) {
  const now = Date.now();
  for (const [id, soldier] of Object.entries(soldiers)) {
    const wasOnline = soldier.status === 'ONLINE';
    if (now - soldier.lastSeen > 15000) {
      if (wasOnline) {
        soldier.status = 'OFFLINE';
        logger.info(`${id} went OFFLINE`);
        io.emit('device_offline', { deviceId: id });
      }
    } else {
      soldier.status = 'ONLINE';
    }
    io.emit('live_location_update', { ...soldier });
  }
}

async function updateDatabase(deviceId, soldier) {
  try {
    const db = getDatabase();
    if (!db) return;
    await db.run(
      `INSERT INTO soldiers (deviceId, latitude, longitude, battery, status, updatedAt)
       VALUES (?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(deviceId) DO UPDATE SET
         latitude = excluded.latitude,
         longitude = excluded.longitude,
         battery = excluded.battery,
         status = excluded.status,
         updatedAt = datetime('now')`,
      deviceId,
      soldier.telemetry?.lat ?? null,
      soldier.telemetry?.lon ?? null,
      soldier.diagnostics?.batteryPct ?? null,
      soldier.status || 'ONLINE'
    );
  } catch (err) {
    logger.error('DB update failed', err.message);
  }
}

async function loadSoldiersFromDB() {
  try {
    const db = getDatabase();
    if (!db) return;
    const rows = await db.all('SELECT * FROM soldiers');
    for (const row of rows) {
      soldiers[row.deviceId] = {
        deviceId: row.deviceId,
        telemetry: row.latitude != null && row.longitude != null
          ? { lat: row.latitude, lon: row.longitude }
          : null,
        diagnostics: row.battery != null ? { batteryPct: row.battery } : null,
        status: row.status || 'OFFLINE',
        lastSeen: row.updatedAt ? new Date(row.updatedAt + 'Z').getTime() : Date.now(),
      };
    }
    logger.info(`Loaded ${rows.length} soldiers from database`);
  } catch (err) {
    logger.error('Failed to load soldiers from DB', err.message);
  }
}

module.exports = {
  soldiers,
  updateSoldier,
  getSoldier,
  getAllSoldiers,
  getOnlineSoldiers,
  markOffline,
  checkStaleSoldiers,
  loadSoldiersFromDB,
};
