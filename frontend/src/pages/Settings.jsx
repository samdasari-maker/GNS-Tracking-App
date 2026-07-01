import { Settings as SettingsIcon } from 'lucide-react';

export default function Settings() {
  return (
    <div className="flex flex-col items-center justify-center py-10 sm:py-20 text-center px-4">
      <SettingsIcon className="text-emerald-500 mb-4" size={36} />
      <h2 className="text-2xl font-bold text-white mb-2">Settings</h2>
      <p className="text-slate-400 max-w-md">
        Configure system preferences, map theme, units, and communication parameters.
      </p>
    </div>
  );
}
