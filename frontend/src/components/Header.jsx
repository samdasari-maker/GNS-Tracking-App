import { ShieldAlert, Wifi } from 'lucide-react';
import { useSoldiers } from '../context/SoldierContext';

export default function Header() {
  const { connected } = useSoldiers();

  return (
    <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800 pb-3 sm:pb-4 mb-4 sm:mb-6 gap-2">
      <div className="flex items-center gap-2 sm:gap-3">
        <img src="https://cdn.corenexis.com/f/1uPxGyYtNCA.webp" alt="Logo" className="h-7 sm:h-9 w-7 sm:w-9" />
        <div>
          <p className="text-[10px] sm:text-xs text-emerald-500 tracking-widest">GNS Tracking System</p>
        </div>
      </div>
      <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
        <Wifi className={connected ? 'text-green-500' : 'text-red-500'} size={14} />
        <span className={connected ? 'text-green-500' : 'text-red-500'}>
          {connected ? 'SERVER CONNECTED' : 'SERVER OFFLINE'}
        </span>
      </div>
    </header>
  );
}
