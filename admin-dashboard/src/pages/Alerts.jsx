import { useEffect, useState } from 'react';
import { CheckCircle, AlertTriangle } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

function WifiOff(props) {
  return <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.56 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>;
}

function AlertIcon({ type }) {
  if (type === 'OFFLINE') return <WifiOff className="text-red-500" size={16} />;
  return <AlertTriangle className="text-yellow-500" size={16} />;
}

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/alerts?limit=100')
      .then((res) => setAlerts(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? alerts : alerts.filter((a) => {
    if (filter === 'unread') return !a.acknowledged;
    return a.type === filter;
  });

  async function ack(id) {
    try {
      await api.post(`/alerts/${id}/acknowledge`);
      setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, acknowledged: true } : a));
      toast.success('Alert acknowledged');
    } catch {}
  }

  if (loading) return <div className="text-emerald-500 font-bold">Loading alerts...</div>;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <h1 className="text-lg sm:text-2xl font-black tracking-widest text-white">ALERTS</h1>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {['all', 'unread', 'OFFLINE'].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wider transition-colors whitespace-nowrap ${filter === f ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {filtered.length === 0 && (
          <div className="text-slate-600 text-sm italic text-center py-10">No alerts</div>
        )}
        {filtered.map((a) => (
          <div key={a.id} className={`bg-slate-900 border rounded-xl p-4 flex items-start gap-3 ${a.acknowledged ? 'border-slate-800' : 'border-emerald-600/40'}`}>
            <AlertIcon type={a.type} />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold">{a.deviceId || 'SYSTEM'}</span>
                <span className="text-[10px] text-slate-500">{new Date(a.timestamp).toLocaleString()}</span>
              </div>
              <p className="text-sm text-slate-400 mt-1">{a.message}</p>
            </div>
            {!a.acknowledged && (
              <button onClick={() => ack(a.id)} className="text-emerald-500 hover:text-emerald-400" title="Acknowledge">
                <CheckCircle size={18} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
