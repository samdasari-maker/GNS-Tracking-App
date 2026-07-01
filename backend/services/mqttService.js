const mqtt = require('mqtt');
const logger = require('../utils/logger');
const { safeParseJSON } = require('../utils/helpers');

const MQTT_HOST = process.env.MQTT_HOST || 'mqtt://localhost';
const MQTT_PORT = process.env.MQTT_PORT || 1883;
const TOPIC_PREFIX = 'nextdefence/tracking';
const TOPIC_TELEMETRY = `${TOPIC_PREFIX}/+/telemetry`;

let client = null;
let onTelemetryCallback = null;

function connect(onTelemetry) {
  onTelemetryCallback = onTelemetry;

  const url = `${MQTT_HOST}:${MQTT_PORT}`;
  logger.info(`Connecting to MQTT broker at ${url}`);

  client = mqtt.connect(url, {
    clientId: `nextdefence_backend_${Math.random().toString(36).slice(2, 8)}`,
    clean: true,
    reconnectPeriod: 5000,
  });

  client.on('connect', () => {
    logger.info('MQTT connected');
    client.subscribe(TOPIC_TELEMETRY, { qos: 1 }, (err) => {
      if (err) {
        logger.error('MQTT subscribe failed', err.message);
      } else {
        logger.info(`Subscribed to ${TOPIC_TELEMETRY}`);
      }
    });
  });

  client.on('message', (topic, message) => {
    const raw = message.toString();
    const data = safeParseJSON(raw);
    if (!data) {
      logger.warn('Invalid MQTT JSON', raw);
      return;
    }

    const deviceId = data.deviceId || topic.split('/')[2] || 'unknown';

    if (onTelemetryCallback) {
      onTelemetryCallback({ deviceId, ...data });
    }
  });

  client.on('error', (err) => {
    logger.error('MQTT error', err.message);
  });

  client.on('close', () => {
    logger.warn('MQTT disconnected');
  });

  client.on('offline', () => {
    logger.warn('MQTT went offline');
  });
}

function disconnect() {
  if (client) {
    client.end(true);
    client = null;
    logger.info('MQTT disconnected');
  }
}

function publishTelemetry(deviceId, data) {
  if (!client || !client.connected) {
    logger.warn('MQTT not connected, cannot publish');
    return false;
  }
  const topic = `${TOPIC_PREFIX}/${deviceId}/telemetry`;
  client.publish(topic, JSON.stringify(data), { qos: 1 });
  return true;
}

module.exports = { connect, disconnect, publishTelemetry };
