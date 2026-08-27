import React, { useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  Info,
  ChevronDown,
  ChevronUp,
  User,
  Cpu,
  Sparkles,
  CheckCircle2,
  Wrench,
  X,
} from 'lucide-react';
import { DataAnomaly, DataHealthReport } from '../types/supplyChain';

interface DataValidationBannerProps {
  healthReport: DataHealthReport;
  onFixAnomaly?: (anomaly: DataAnomaly) => void;
}

export const DataValidationBanner: React.FC<DataValidationBannerProps> = ({
  healthReport,
  onFixAnomaly,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const { is_valid, total_items, validated_items_count, anomalies } = healthReport;

  const criticalAnomalies = anomalies.filter((a) => a.severity === 'critical');
  const warningAnomalies = anomalies.filter((a) => a.severity === 'warning');

  return (
    <div className="mb-6 rounded-2xl neu-card overflow-hidden transition-all duration-300 border border-white/[0.06]">
      {/* Primary Bar */}
      <div className="p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        
        {/* Left Status */}
        <div className="flex items-center space-x-3">
          <div
            className={`p-2 rounded-xl flex items-center justify-center shrink-0 ${
              criticalAnomalies.length > 0
                ? 'neu-well text-rose-400 border border-rose-500/30'
                : warningAnomalies.length > 0
                ? 'neu-well text-amber-400 border border-amber-500/30'
                : 'neu-well text-emerald-400 border border-emerald-500/30'
            }`}
          >
            {criticalAnomalies.length > 0 ? (
              <AlertOctagon className="w-4 h-4 text-rose-400 animate-pulse" />
            ) : warningAnomalies.length > 0 ? (
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-white tracking-tight flex items-center gap-1.5">
                Data Precision & AI Verification
              </span>
              <span
                className={`text-[9px] font-mono font-semibold px-2 py-0.5 rounded-md border ${
                  criticalAnomalies.length > 0
                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                    : warningAnomalies.length > 0
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                }`}
              >
                {criticalAnomalies.length > 0
                  ? `${criticalAnomalies.length} Critical Inconsistencies`
                  : warningAnomalies.length > 0
                  ? `${warningAnomalies.length} AI Advisory Warnings`
                  : '100% Validated & Accurate'}
              </span>
              <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">
                ({validated_items_count}/{total_items} items validated)
              </span>
            </div>

            <p className="text-[11px] text-slate-400 mt-0.5">
              User-Input-First Architecture: User data is strictly validated before mathematical and AI synthesis.
            </p>
          </div>
        </div>

        {/* Center / Right: Provenance Legend & Drawer Toggle */}
        <div className="flex items-center gap-2 flex-wrap justify-between lg:justify-end">
          {/* Provenance Pills */}
          <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
            <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.06] text-slate-300">
              <User className="w-2.5 h-2.5 text-cyan-400" /> User Input
            </span>
            <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.06] text-slate-300">
              <Cpu className="w-2.5 h-2.5 text-purple-400" /> System Math
            </span>
            <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.06] text-slate-300">
              <Sparkles className="w-2.5 h-2.5 text-emerald-400" /> AI Forecast
            </span>
          </div>

          {/* Toggle Anomalies Drawer */}
          {anomalies.length > 0 ? (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className={`text-xs px-3 py-1.5 rounded-xl neu-btn font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                criticalAnomalies.length > 0 ? 'text-rose-400 hover:text-rose-300' : 'text-amber-400 hover:text-amber-300'
              }`}
            >
              <span>{isExpanded ? 'Hide Anomalies' : `View ${anomalies.length} Anomalies`}</span>
              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          ) : (
            <div className="flex items-center space-x-1.5 text-[11px] text-emerald-400 font-mono px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>All Systems Nominal</span>
            </div>
          )}
        </div>

      </div>

      {/* Expanded Anomalies Drawer */}
      {isExpanded && anomalies.length > 0 && (
        <div className="border-t border-white/[0.05] bg-[#0A0D15]/80 p-4 space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between pb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              AI Assistant Detected Discrepancies & Operational Risks
            </span>
            <span className="text-[10px] text-slate-500">
              Generated based strictly on your input parameters
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {anomalies.map((anom) => (
              <div
                key={anom.id}
                className={`p-3.5 rounded-xl border flex flex-col justify-between space-y-2 transition-all ${
                  anom.severity === 'critical'
                    ? 'bg-rose-500/[0.06] border-rose-500/30'
                    : 'bg-amber-500/[0.06] border-amber-500/30'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5 mb-1.5">
                    <span
                      className={`text-xs font-bold flex items-center gap-1.5 ${
                        anom.severity === 'critical' ? 'text-rose-400' : 'text-amber-400'
                      }`}
                    >
                      {anom.severity === 'critical' ? (
                        <AlertOctagon className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span className="truncate">{anom.title}</span>
                    </span>
                    <span
                      className={`text-[9px] uppercase font-mono px-1.5 py-0.2 rounded font-semibold ${
                        anom.severity === 'critical'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {anom.severity}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 leading-relaxed">{anom.message}</p>
                </div>

                {anom.recommendation && (
                  <div className="pt-2 border-t border-white/[0.05] flex items-start justify-between gap-2">
                    <p className="text-[10px] text-slate-400 leading-snug">
                      <strong className="text-slate-300">AI Advice:</strong> {anom.recommendation}
                    </p>
                    {onFixAnomaly && (
                      <button
                        onClick={() => onFixAnomaly(anom)}
                        className="neu-btn px-2.5 py-1 rounded-lg text-[10px] font-medium text-slate-200 hover:text-white shrink-0 flex items-center gap-1 cursor-pointer"
                        title="Review / Resolve in Editor"
                      >
                        <Wrench className="w-3 h-3 text-cyan-400" />
                        <span>Fix</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
