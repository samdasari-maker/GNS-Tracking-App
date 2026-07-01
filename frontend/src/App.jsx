import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { LayoutDashboard, Navigation, Footprints, Flag, Compass, Settings as SettingsIcon, Wrench, Map, Activity, LogOut } from 'lucide-react';
import { SoldierProvider } from './context/SoldierContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import NavigationPage from './pages/Navigation';
import Tracks from './pages/Tracks';
import Waypoints from './pages/Waypoints';
import CompassPage from './pages/Compass';
import Settings from './pages/Settings';
import Utilities from './pages/Utilities';
import RoutesPage from './pages/Routes';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/navigation', label: 'Navigate', icon: Navigation },
  { to: '/routes', label: 'Routes', icon: Map },
  { to: '/tracks', label: 'Tracks', icon: Footprints },
  { to: '/waypoints', label: 'Waypoints', icon: Flag },
  { to: '/compass', label: 'Compass', icon: Compass },
  { to: '/utilities', label: 'Tools', icon: Wrench },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
];

function AppContent() {
  const { user, logout } = useAuth();

  return (
    <SoldierProvider>
      <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col">
        {/* Top header bar */}
        <header className="flex items-center justify-between px-3 sm:px-6 py-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <img src="https://cdn.corenexis.com/f/1uPxGyYtNCA.webp" alt="Logo" className="h-7 w-7 sm:h-9 sm:w-9" />
            <div className="hidden sm:block">
              <h1 className="text-lg sm:text-xl font-black tracking-widest text-white leading-tight">NEXT DEFENCE</h1>
              <p className="text-[9px] text-emerald-500 tracking-widest leading-tight">TACTICAL COMMAND CENTER</p>
            </div>
            <div className="sm:hidden">
              <p className="text-sm font-black tracking-widest text-white">GNSS TRACKING</p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden sm:inline text-xs text-slate-500">{user?.userid}</span>
            <button onClick={logout} className="flex items-center gap-1 px-2 py-1.5 text-xs text-red-400 hover:bg-red-950/30 rounded-lg transition-colors">
              <LogOut size={14} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Main content area */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-6 pb-20 sm:pb-6">
          <div className="mx-auto max-w-[1800px]">
            <Routes>
              <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/navigation" element={<ProtectedRoute><NavigationPage /></ProtectedRoute>} />
              <Route path="/tracks" element={<ProtectedRoute><Tracks /></ProtectedRoute>} />
              <Route path="/waypoints" element={<ProtectedRoute><Waypoints /></ProtectedRoute>} />
              <Route path="/compass" element={<ProtectedRoute><CompassPage /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
              <Route path="/utilities" element={<ProtectedRoute><Utilities /></ProtectedRoute>} />
              <Route path="/routes" element={<ProtectedRoute><RoutesPage /></ProtectedRoute>} />
            </Routes>
          </div>
        </main>

        {/* Bottom navigation (mobile) */}
        <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 flex justify-around items-center px-1 py-1 z-50">
          {navItems.slice(0, 5).map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg text-[10px] font-bold tracking-wider transition-colors ${
                  isActive
                    ? 'text-emerald-500'
                    : 'text-slate-500 hover:text-slate-300'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg text-[10px] font-bold tracking-wider transition-colors ${
                isActive
                  ? 'text-emerald-500'
                  : 'text-slate-500 hover:text-slate-300'
              }`
            }
          >
            <SettingsIcon size={18} />
            More
          </NavLink>
        </nav>

        {/* Desktop sidebar nav */}
        <nav className="hidden sm:flex gap-2 px-6 pb-4 flex-wrap">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold tracking-wider transition-colors ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                }`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
          <div className="ml-auto flex items-center gap-2 text-xs text-slate-600">
            <Activity size={14} className="text-emerald-500" />
            v1.0.0
          </div>
        </nav>
      </div>
    </SoldierProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={<AppContent />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
