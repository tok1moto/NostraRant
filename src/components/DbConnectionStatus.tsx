import React, { useState } from 'react';
import { Database, AlertTriangle, RefreshCw, CheckCircle2, ShieldAlert } from 'lucide-react';
import { DbHealthStatus } from '../types/database';

interface DbConnectionStatusProps {
  health: DbHealthStatus;
  onRefreshHealth: () => void;
  onResetData: () => Promise<void>;
}

export const DbConnectionStatus: React.FC<DbConnectionStatusProps> = ({
  health,
  onRefreshHealth,
  onResetData,
}) => {
  const [showDropdown, setShowDropdown] = useState<boolean>(false);
  const [isResetting, setIsResetting] = useState<boolean>(false);
  const [confirmText, setConfirmText] = useState<string>('');

  const handleReset = async () => {
    if (confirmText !== 'RESET') return;
    setIsResetting(true);
    try {
      await onResetData();
      setShowDropdown(false);
      setConfirmText('');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer border ${
          health.connected
            ? 'neu-btn text-emerald-400 border-emerald-500/20 hover:border-emerald-500/40'
            : 'neu-btn text-rose-400 border-rose-500/20 hover:border-rose-500/40'
        }`}
        title={health.message}
      >
        <span
          className={`w-2 h-2 rounded-full ${
            health.connected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
          }`}
        />
        <Database className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">
          {health.connected ? `PostgreSQL${health.database ? `: ${health.database}` : ''}` : 'DB Disconnected'}
        </span>
      </button>

      {showDropdown && (
        <div className="absolute right-0 top-full mt-2 w-80 neu-card rounded-2xl p-4 border border-white/[0.08] shadow-2xl z-50 animate-scaleUp text-xs">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-cyan-400" />
              <span className="font-bold text-white">PostgreSQL Status</span>
            </div>
            <button
              onClick={onRefreshHealth}
              className="p-1 rounded-lg neu-btn text-slate-400 hover:text-white cursor-pointer"
              title="Refresh Connection"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex items-center justify-between text-slate-400 font-mono">
              <span>Status:</span>
              <span className={health.connected ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                {health.connected ? 'ONLINE (Port 5432)' : 'OFFLINE'}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 bg-black/20 p-2 rounded-xl font-mono break-all">
              {health.message}
            </div>
          </div>

          {/* Safe Data Reset Section */}
          <div className="pt-3 border-t border-white/[0.06]">
            <div className="flex items-center gap-1.5 text-rose-400 font-mono text-[11px] font-bold mb-1.5">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Safe Database Reset</span>
            </div>
            <p className="text-[10px] text-slate-400 mb-2">
              Wipes all operational rows (ingredients, recipes, sales, POs) while keeping the database schema intact.
            </p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Type RESET to confirm"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                className="neu-input px-2 py-1 text-[10px] font-mono rounded-lg text-white flex-1"
              />
              <button
                onClick={handleReset}
                disabled={confirmText !== 'RESET' || isResetting}
                className="neu-btn px-2.5 py-1 text-[10px] font-bold text-rose-400 hover:text-rose-300 rounded-lg disabled:opacity-30 cursor-pointer"
              >
                {isResetting ? 'Wiping...' : 'Reset'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
