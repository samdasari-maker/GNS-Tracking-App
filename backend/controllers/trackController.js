const soldierService = require('../services/soldierService');
const trackingService = require('../services/trackingService');
const alertService = require('../services/alertService');

function getSoldiers(req, res) {
  const all = soldierService.getAllSoldiers();
  res.json({ count: Object.keys(all).length, soldiers: all });
}

function getSoldier(req, res) {
  const { deviceId } = req.params;
  const soldier = soldierService.getSoldier(deviceId);
  if (!soldier) return res.status(404).json({ error: 'Soldier not found' });
  res.json(soldier);
}

function getOnlineCount(req, res) {
  const online = soldierService.getOnlineSoldiers();
  res.json({ count: Object.keys(online).length, soldiers: online });
}

async function getTracks(req, res) {
  try {
    const tracks = await trackingService.getTracks();
    res.json(tracks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function getTrackPoints(req, res) {
  try {
    const points = await trackingService.getTrackPoints(req.params.trackId);
    res.json(points);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

function getAlerts(req, res) {
  const limit = parseInt(req.query.limit) || 50;
  res.json(alertService.getAlerts(limit));
}

function acknowledgeAlert(req, res) {
  const { alertId } = req.params;
  const ok = alertService.acknowledgeAlert(alertId);
  if (!ok) return res.status(404).json({ error: 'Alert not found' });
  res.json({ success: true });
}

module.exports = { getSoldiers, getSoldier, getOnlineCount, getTracks, getTrackPoints, getAlerts, acknowledgeAlert };
