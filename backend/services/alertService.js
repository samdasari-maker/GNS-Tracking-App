const logger = require('../utils/logger');

const alerts = [];

function createAlert({ type, severity, deviceId, message, data }) {
  const alert = {
    id: `alert_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    type: type || 'INFO',
    severity: severity || 'LOW',
    deviceId: deviceId || null,
    message: message || '',
    data: data || null,
    timestamp: new Date().toISOString(),
    acknowledged: false,
  };

  alerts.unshift(alert);
  if (alerts.length > 200) alerts.length = 200;

  logger.warn(`ALERT [${severity}] ${deviceId || 'SYSTEM'}: ${message}`);
  return alert;
}

function getAlerts(limit = 50) {
  return alerts.slice(0, limit);
}

function acknowledgeAlert(alertId) {
  const alert = alerts.find((a) => a.id === alertId);
  if (alert) {
    alert.acknowledged = true;
    return true;
  }
  return false;
}

function clearAlerts() {
  alerts.length = 0;
}

module.exports = { createAlert, getAlerts, acknowledgeAlert, clearAlerts };
