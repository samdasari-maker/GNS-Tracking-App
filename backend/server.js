require('dotenv').config();

const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const { connectDatabase } = require('./config/database');
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');

const logger = require('./utils/logger');
const soldierService = require('./services/soldierService');
const trackingService = require('./services/trackingService');
const mqttService = require('./services/mqttService');

const trackRoutes = require('./routes/trackRoutes');
const waypointRoutes = require('./routes/waypointRoutes');
const routeRoutes = require('./routes/routeRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const userRoutes = require('./routes/userRoutes');
const osrmRoutes = require('./routes/osrmRoutes');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const SERIAL_PORT = process.env.SERIAL_PORT || 'COM7';
const BAUD_RATE = parseInt(process.env.BAUD_RATE) || 115200;
const DEMO_MODE = process.env.DEMO_MODE === 'true';

let port = null;
let parser = null;
let demoInterval = null;
let lastSerialActivity = 0;

// =========================================
// DEMO / SIMULATION MODE
// =========================================
const DEMO_DEVICES = [
  { deviceId: 'SOLDIER_01', displayName: 'Alpha Squad' },
];

function startDemoMode() {
  if (demoInterval) return;
  logger.info('Starting Demo Mode — generating simulated telemetry');
  console.log('   ℹ️  Demo soldiers: SOLDIER_01');
  console.log(`   ℹ️  To disable, set DEMO_MODE=false in backend/.env and restart\n`);

  demoInterval = setInterval(() => {
    DEMO_DEVICES.forEach((d) => {
      const lat = 17.42 + (Math.random() - 0.5) * 0.01;
      const lon = 78.45 + (Math.random() - 0.5) * 0.01;
      const payload = {
        deviceId: d.deviceId,
        telemetry: { lat: +lat.toFixed(6), lon: +lon.toFixed(6) },
        diagnostics: { batteryPct: Math.floor(70 + Math.random() * 30) },
        status: 'ONLINE',
      };
      trackingService.processTelemetry(payload, soldierService, io);
    });
  }, 3000);
}

function stopDemoMode() {
  if (demoInterval) {
    clearInterval(demoInterval);
    demoInterval = null;
    logger.info('Demo Mode stopped');
  }
}

function checkAutoDemo() {
  if (!DEMO_MODE) return;
  const elapsed = Date.now() - lastSerialActivity;
  const hasSoldiers = Object.keys(soldierService.getAllSoldiers()).length > 0;
  if (elapsed > 30000 && !hasSoldiers && !demoInterval) {
    startDemoMode();
  }
}

// =========================================
// HANDLE INCOMING SERIAL DATA
// =========================================
function handleSerialData(data) {
  lastSerialActivity = Date.now();
  stopDemoMode();

  const raw = data.toString().trim();
  if (!raw) return;

  try {
    const payload = JSON.parse(raw);
    trackingService.processTelemetry(payload, soldierService, io);
  } catch (err) {
    logger.warn('Failed to parse serial data', raw.slice(0, 200));
  }
}

// =========================================
// MQTT TELEMETRY HANDLER
// =========================================
function handleMQTTTelemetry(payload) {
  trackingService.processTelemetry(payload, soldierService, io);
}

// =========================================
// CONNECT SERIAL PORT
// =========================================
function connectSerial() {
  logger.info(`Looking for ESP32 on ${SERIAL_PORT}...`);

  port = new SerialPort({
    path: SERIAL_PORT,
    baudRate: BAUD_RATE,
    autoOpen: false,
  });

  port.open((err) => {
    if (err) {
      logger.warn(`ESP32 not found on ${SERIAL_PORT}, retrying in 3s`);
      setTimeout(connectSerial, 3000);
      return;
    }

    logger.info('ESP32 connected');

    parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));
    parser.on('data', handleSerialData);
  });

  port.on('close', () => {
    logger.warn('ESP32 disconnected, retrying in 3s');
    setTimeout(connectSerial, 3000);
  });

  port.on('error', (err) => {
    logger.error('Serial error', err.message);
  });
}

// =========================================
// SOLDIER OFFLINE CHECK (every 1s)
// =========================================
setInterval(() => {
  soldierService.checkStaleSoldiers(io);
  checkAutoDemo();
}, 1000);

// =========================================
// SOCKET.IO CONNECTION
// =========================================
io.on('connection', (socket) => {
  logger.info(`Frontend connected: ${socket.id}`);
  socket.emit('current_soldiers', soldierService.getAllSoldiers());

  socket.on('simulate_telemetry', (data) => {
    lastSerialActivity = Date.now();
    stopDemoMode();
    trackingService.processTelemetry(data, soldierService, io);
  });
});

// =========================================
// API ROUTES
// =========================================
app.use('/api', trackRoutes);
app.use('/api/waypoints', waypointRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/auth', userRoutes);
app.use('/api/osrm', osrmRoutes);

app.get('/', (req, res) => {
  const all = soldierService.getAllSoldiers();
  res.json({
    status: 'ONLINE',
    connectedSoldiers: Object.keys(all).length,
    serialPort: `${SERIAL_PORT} @ ${BAUD_RATE} baud`,
    demoMode: !!demoInterval,
    mqtt: process.env.MQTT_HOST ? 'configured' : 'not configured',
  });
});

app.post('/api/demo/start', (req, res) => {
  startDemoMode();
  res.json({ status: 'demo started', soldiers: DEMO_DEVICES.map(d => d.deviceId) });
});

app.post('/api/demo/stop', (req, res) => {
  stopDemoMode();
  res.json({ status: 'demo stopped' });
});

// =========================================
// SEED DEFAULT USER
// =========================================
async function seedDefaultUser() {
  try {
    const bcrypt = require('bcryptjs');
    const { getDatabase } = require('./config/database');
    const db = getDatabase();
    const existingSoldier = await db.get('SELECT id FROM users WHERE username = ?', 'soldier');
    if (!existingSoldier) {
      const hash = await bcrypt.hash('soldier123', 10);
      await db.run(
        'INSERT INTO users (username, password, displayName, deviceId) VALUES (?, ?, ?, ?)',
        'soldier', hash, 'Soldier One', 'SOLDIER_01'
      );
      logger.info('Created default user: soldier / soldier123');
    }
    const existingAdmin = await db.get('SELECT id FROM users WHERE username = ?', 'admin');
    if (!existingAdmin) {
      const hash = await bcrypt.hash('nextdefence123', 10);
      await db.run(
        'INSERT INTO users (username, password, displayName, role) VALUES (?, ?, ?, ?)',
        'admin', hash, 'Admin', 'admin'
      );
      logger.info('Created default admin: admin / nextdefence123');
    }
  } catch (err) {
    logger.error('Seed user failed', err.message);
  }
}

// =========================================
// START SERVER
// =========================================
async function startServer() {
  try {
    await connectDatabase();

    await seedDefaultUser();

    await soldierService.loadSoldiersFromDB();

    const osrmService = require('./services/osrmService');
    await osrmService.init();

    connectSerial();

    if (process.env.MQTT_HOST) {
      mqttService.connect(handleMQTTTelemetry);
    } else {
      logger.info('MQTT disabled (no MQTT_HOST set) — using serial only');
    }

    server.listen(3000, () => {
      logger.info('Server running on port 3000');
      console.log('🚀 Next Defence Backend Online');
      console.log(`   REST API : http://localhost:3000/api`);
      console.log(`   OSRM API : http://localhost:3000/api/osrm`);
      console.log(`   Map Page : http://localhost:3000/leaflet-map.html`);
      console.log(`   Socket.IO: ws://localhost:3000`);
      console.log(`   Serial   : ${SERIAL_PORT} @ ${BAUD_RATE} baud`);
      console.log(`   Demo Mode: ${DEMO_MODE ? 'ENABLED (auto-start after 30s no data)' : 'DISABLED'}`);
      console.log(`   To start demo manually: POST http://localhost:3000/api/demo/start\n`);
    });
  } catch (err) {
    logger.error('Failed to start server', err.message);
    process.exit(1);
  }
}

startServer();
