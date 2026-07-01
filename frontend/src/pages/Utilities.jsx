import { Wrench } from 'lucide-react';

export default function Utilities() {
  return (
    <div className="flex flex-col items-center justify-center py-10 sm:py-20 text-center px-4">
      <Wrench className="text-emerald-500 mb-4" size={36} />
      <h2 className="text-2xl font-bold text-white mb-2">Utilities</h2>
      <p className="text-slate-400 max-w-md">
        Diagnostic tools, signal testing, and system maintenance utilities.
      </p>
    </div>
  );
}
