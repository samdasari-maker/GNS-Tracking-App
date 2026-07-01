import { Flag } from 'lucide-react';

export default function Waypoints() {
  return (
    <div className="flex flex-col items-center justify-center py-10 sm:py-20 text-center px-4">
      <Flag className="text-emerald-500 mb-4" size={36} />
      <h2 className="text-2xl font-bold text-white mb-2">Waypoints</h2>
      <p className="text-slate-400 max-w-md">
        Manage mission waypoints — create, edit, and assign coordinates for patrol routes.
      </p>
    </div>
  );
}
