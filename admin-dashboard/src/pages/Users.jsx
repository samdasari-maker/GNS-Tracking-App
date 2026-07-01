import { useEffect, useState } from 'react';
import { Plus, Trash2, UserPlus } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ username: '', password: '', displayName: '', deviceId: '' });

  function loadUsers() {
    api.get('/soldiers').then((res) => {
      const soldiers = Object.values(res.data.soldiers || {});
      const mapped = soldiers.map((s) => ({
        id: s.deviceId,
        username: s.deviceId,
        displayName: s.deviceId,
        deviceId: s.deviceId,
        status: s.status,
        location: s?.telemetry ? `${s.telemetry.lat.toFixed(4)}, ${s.telemetry.lon.toFixed(4)}` : '--',
      }));
      setUsers(mapped);
    }).catch(() => {}).finally(() => setLoading(false));
  }

  useEffect(() => { loadUsers(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      await api.post('/auth/register', form);
      toast.success(`User ${form.username} created`);
      setForm({ username: '', password: '', displayName: '', deviceId: '' });
      setShowForm(false);
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create user');
    }
  }

  if (loading) return <div className="text-emerald-500 font-bold">Loading...</div>;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <h1 className="text-lg sm:text-2xl font-black tracking-widest text-white">FIELD USERS</h1>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">
          <UserPlus size={16} /> {showForm ? 'CLOSE' : 'ADD USER'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200" placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            <input className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <input className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200" placeholder="Display Name" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
            <input className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200" placeholder="Device ID (e.g. SOLDIER_01)" value={form.deviceId} onChange={(e) => setForm({ ...form, deviceId: e.target.value })} />
          </div>
          <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">
            CREATE USER
          </button>
        </form>
      )}

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-slate-500 text-xs tracking-widest">
              <th className="text-left p-3">USER</th>
              <th className="text-left p-3">DEVICE ID</th>
              <th className="text-left p-3">STATUS</th>
              <th className="text-left p-3">LOCATION</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && (
              <tr><td colSpan={4} className="p-6 text-center text-slate-600 italic">No users registered</td></tr>
            )}
            {users.map((u) => (
              <tr key={u.id} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                <td className="p-3 font-bold">{u.displayName}</td>
                <td className="p-3 text-slate-400">{u.deviceId}</td>
                <td className="p-3">
                  <span className={`${u.status === 'ACTIVE' || u.status === 'ONLINE' ? 'text-emerald-500' : 'text-red-500'} font-bold`}>
                    {u.status || 'N/A'}
                  </span>
                </td>
                <td className="p-3 text-slate-400 text-xs">{u.location}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
