const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');

const app = express();

app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*'
  }
});

// =========================================
// CHANGE THIS TO YOUR ESP32 COM PORT
// =========================================

const SERIAL_PORT = 'COM7';
const BAUD_RATE = 115200;

// =========================================

let soldiers = {};

let port = null;
let parser = null;

// =========================================
// HANDLE INCOMING SERIAL DATA
// =========================================
function handleSerialData(line) {

  line = line.trim();

  if (!line.startsWith('{')) {

    console.log(
      '⚠ Ignored:',
      line
    );

    return;
  }

  try {

    console.log(
      '📦 JSON:',
      line
    );

    const payload = JSON.parse(line);

    payload.status = 'ONLINE';

    payload.lastSeen = Date.now();

    soldiers[payload.deviceId] = payload;

    io.emit(
      'live_location_update',
      payload
    );

    console.log(
      `🟢 ${payload.deviceId} ONLINE`
    );

  }
  catch(err) {

    console.log(
      '❌ JSON Parse Error'
    );

  }

}

// =========================================
// CONNECT SERIAL PORT
// =========================================

function connectSerial() {

  console.log(
    '🔍 Looking For ESP32...'
  );

  port = new SerialPort({
    path: SERIAL_PORT,
    baudRate: BAUD_RATE,
    autoOpen: false
  });

  port.open((err) => {

    if (err) {

      console.log(
        '❌ ESP32 Not Found'
      );

      setTimeout(
        connectSerial,
        3000
      );

      return;

    }

    console.log(
      '✅ ESP32 Connected'
    );

    parser = port.pipe(
      new ReadlineParser({
        delimiter: '\n'
      })
    );

    parser.on(
      'data',
      handleSerialData
    );

  });

  port.on('close', () => {

    console.log(
      '🔌 ESP32 Disconnected'
    );

    setTimeout(
      connectSerial,
      3000
    );

  });

  port.on('error', (err) => {

    console.log(
      '❌ Serial Error:',
      err.message
    );

  });

}

// =========================================
// START SERIAL LISTENER
// =========================================

connectSerial();

// =========================================
// SOLDIER OFFLINE CHECK
// =========================================

setInterval(() => {

  const now = Date.now();

  Object.keys(soldiers).forEach((id) => {

    const soldier = soldiers[id];

    if (
      now - soldier.lastSeen > 15000
    ) {

      if (
        soldier.status !== 'OFFLINE'
      ) {

        soldier.status = 'OFFLINE';

        console.log(
          `🔴 ${id} OFFLINE`
        );

      }

    }
    else {

      soldier.status = 'ONLINE';

    }

    io.emit(
      'live_location_update',
      soldier
    );

  });

}, 1000);

// =========================================
// SOCKET.IO CONNECTION
// =========================================

io.on('connection', (socket) => {

  console.log(
    '🖥 Frontend Connected:',
    socket.id
  );

  socket.emit(
    'current_soldiers',
    soldiers
  );

});

// =========================================
// TEST ROUTE
// =========================================

app.get('/', (req, res) => {

  res.json({

    status: 'ONLINE',

    connectedSoldiers:
      Object.keys(
        soldiers
      ).length,

    serialPort:
      SERIAL_PORT

  });

});

// =========================================
// START SERVER
// =========================================

server.listen(3000, () => {

  console.log(
    '🚀 Server Running On Port 3000'
  );

});