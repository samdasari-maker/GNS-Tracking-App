import React, { useEffect, useState } from 'react';
import io from 'socket.io-client';

import {
  ShieldAlert,
  Battery,
  MapPin,
  Activity,
  Terminal,
  Wifi
} from 'lucide-react';

const socket = io('http://localhost:3000');

export default function App() {

  const [soldiers, setSoldiers] = useState({});
  const [logs, setLogs] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {

    socket.on('connect', () => {

      setConnected(true);

    });

    socket.on('disconnect', () => {

      setConnected(false);

    });

    socket.on('current_soldiers', (data) => {

      setSoldiers(data);

    });

    socket.on('live_location_update', (data) => {

      setSoldiers(prev => ({

        ...prev,

        [data.deviceId]: data

      }));

      const statusEmoji =
        data.status === 'ONLINE'
          ? '🟢'
          : '🔴';

      setLogs(prev => [

        `[${new Date().toLocaleTimeString()}] ${statusEmoji} ${data.deviceId} | ${data.status}`,

        ...prev

      ].slice(0, 50));

    });

    return () => {

      socket.off();

    };

  }, []);

  const getRadarX = (lon) => {

    return Math.max(
      5,
      Math.min(
        95,
        ((lon - 78.4700) / 0.0100) * 100
      )
    );

  };

  const getRadarY = (lat) => {

    return Math.max(
      5,
      Math.min(
        95,
        ((17.4300 - lat) / 0.0100) * 100
      )
    );

  };

  return (

    <div className="min-h-screen bg-slate-950 text-slate-200 p-6">

      {/* HEADER */}

      <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-6">

        <div className="flex items-center gap-3">

          <ShieldAlert
            className="text-emerald-500"
            size={36}
          />

          <div>

            <h1 className="text-3xl font-black tracking-widest text-white">
              NEXT DEFENCE
            </h1>

            <p className="text-xs text-emerald-500 tracking-widest">
              TACTICAL COMMAND CENTER
            </p>

          </div>

        </div>

        <div className="flex items-center gap-2">

          <Wifi
            className={
              connected
                ? 'text-green-500'
                : 'text-red-500'
            }
          />

          <span
            className={
              connected
                ? 'text-green-500'
                : 'text-red-500'
            }
          >
            {
              connected
                ? 'SERVER CONNECTED'
                : 'SERVER OFFLINE'
            }
          </span>

        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* LEFT PANEL */}

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">

          <div className="flex items-center gap-2 mb-4">

            <Activity
              className="text-emerald-500"
              size={18}
            />

            <h2 className="font-bold tracking-widest">

              ACTIVE UNITS ({Object.keys(soldiers).length})

            </h2>

          </div>

          <div className="space-y-3">

            {Object.values(soldiers).map((soldier) => (

              <div

                key={soldier.deviceId}

                className={`rounded-lg p-4 border ${
                  soldier.status === 'ONLINE'
                    ? 'border-emerald-500 bg-slate-950'
                    : 'border-red-500 bg-red-950/20'
                }`}

              >

                <div className="flex justify-between">

                  <span className="font-bold">

                    {soldier.deviceId}

                  </span>

                  <span

                    className={`font-bold text-xs ${
                      soldier.status === 'ONLINE'
                        ? 'text-green-500'
                        : 'text-red-500'
                    }`}

                  >

                    {soldier.status}

                  </span>

                </div>

                <div className="mt-3 text-sm space-y-1">

                  <p>

                    LAT : {soldier.telemetry?.lat}

                  </p>

                  <p>

                    LON : {soldier.telemetry?.lon}

                  </p>

                  <div className="flex items-center gap-2">

                    <Battery

                      className={
                        soldier.diagnostics?.batteryPct < 20
                          ? 'text-red-500'
                          : 'text-green-500'
                      }

                    />

                    <span>

                      {soldier.diagnostics?.batteryPct}%

                    </span>

                  </div>

                </div>

              </div>

            ))}

          </div>

        </div>

        {/* RADAR */}

        <div className="lg:col-span-2">

          <div className="bg-slate-900 border border-slate-800 rounded-xl h-[500px] relative overflow-hidden">

            <div

              className="absolute inset-0"

              style={{
                backgroundImage:
                  'linear-gradient(#1e293b 1px, transparent 1px), linear-gradient(90deg,#1e293b 1px,transparent 1px)',
                backgroundSize: '40px 40px'
              }}

            />

            <div className="absolute inset-0 flex items-center justify-center">

              <h2 className="text-slate-700 text-3xl font-bold">

                TACTICAL RADAR

              </h2>

            </div>

            {Object.values(soldiers).map((soldier) => (

              <div

                key={soldier.deviceId}

                className="absolute z-20"

                style={{
                  top: `${getRadarY(soldier.telemetry.lat)}%`,
                  left: `${getRadarX(soldier.telemetry.lon)}%`
                }}

              >

                <div

                  className={`px-2 py-1 rounded text-xs mb-1 border ${
                    soldier.status === 'ONLINE'
                      ? 'border-emerald-500 text-emerald-400 bg-slate-950'
                      : 'border-red-500 text-red-400 bg-slate-950'
                  }`}

                >

                  {soldier.deviceId}

                </div>

                <MapPin

                  size={30}

                  className={
                    soldier.status === 'ONLINE'
                      ? 'text-emerald-500 animate-pulse'
                      : 'text-red-500'
                  }

                />

              </div>

            ))}

          </div>

          {/* TELEMETRY */}

          <div className="bg-black border border-slate-800 rounded-xl mt-6 p-4">

            <div className="flex items-center gap-2 mb-4">

              <Terminal
                className="text-emerald-500"
              />

              <span className="font-bold">

                LIVE TELEMETRY

              </span>

            </div>

            <div className="font-mono text-sm max-h-[250px] overflow-y-auto">

              {logs.map((log, index) => (

                <div

                  key={index}

                  className="text-emerald-400 mb-1"

                >

                  {log}

                </div>

              ))}

            </div>

          </div>

        </div>

      </div>

    </div>

  );

}