import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Users, Bell, LogOut, ShieldAlert, Activity } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/alerts', label: 'Alerts', icon: Bell },
];

export default function MainLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col sm:flex-row">
      <header className="sm:hidden flex items-center justify-between bg-slate-900 border-b border-slate-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <img src="https://cdn.corenexis.com/f/1uPxGyYtNCA.webp" alt="Logo" className="h-6 w-6" />
          <div>
            <div className="text-sm font-black tracking-widest text-white">CONSOLE</div>
            <div className="text-[10px] text-emerald-500 tracking-widest">-</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500">{user?.username}</span>
          <button onClick={logout} className="text-xs text-red-400 hover:text-red-300">
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <aside className="hidden sm:flex w-56 bg-slate-900 border-r border-slate-800 p-4 flex-col">
        <div className="flex items-center gap-2 mb-6 px-3">
          <img src="https://cdn.corenexis.com/f/1uPxGyYtNCA.webp" alt="Logo" className="h-6 w-6" />
          <div>
            <div className="text-sm font-black tracking-widest text-white">NEXT</div>
            <div className="text-[10px] text-emerald-500 tracking-widest">ADMIN</div>
          </div>
        </div>

        <nav className="flex flex-col gap-1 flex-1">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold tracking-wider transition-colors ${
                  isActive
                    ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-600/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-800 pt-3 mt-3 space-y-2">
          <div className="px-3 text-xs text-slate-500 truncate">{user?.username}</div>
          <button onClick={logout} className="flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-950/30 rounded-lg w-full transition-colors">
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </aside>

      <nav className="sm:hidden flex gap-1 px-3 py-2 bg-slate-900 border-b border-slate-800 overflow-x-auto">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold tracking-wider transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-600/30'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`
            }
          >
            <Icon size={14} />
            {label}
          </NavLink>
        ))}
      </nav>

      <main className="flex-1 p-3 sm:p-6 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
