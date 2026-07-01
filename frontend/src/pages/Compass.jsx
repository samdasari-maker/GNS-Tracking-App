import { Navigation } from 'lucide-react';

export default function Compass() {
  return (
    <div className="flex flex-col items-center justify-center py-10 sm:py-20 text-center px-4">
      <Navigation className="text-emerald-500 mb-4" size={36} />
      <h2 className="text-2xl font-bold text-white mb-2">Compass</h2>
      <p className="text-slate-400 max-w-md">
        Digital compass and bearing tool for directional awareness in the field.
      </p>
    </div>
  );
}
