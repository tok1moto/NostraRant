import React from 'react';
import {
  TrendingUp,
  DollarSign,
  AlertTriangle,
  Leaf,
  Layers,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';
import { FullSupplyChainOptimizationResult, OrderingConstraints } from '../types/supplyChain';

interface KpiMetricsProps {
  optimizationResult: FullSupplyChainOptimizationResult;
  orderingConstraints: OrderingConstraints;
}

export const KpiMetrics: React.FC<KpiMetricsProps> = ({
  optimizationResult,
  orderingConstraints,
}) => {
  const { overall_metrics, items } = optimizationResult;

  const criticalItemsCount = items.filter(
    (i) => i.recommendation.urgency === 'CRITICAL' || i.inventory_analysis.shortfall > 0
  ).length;

  const totalCurrentStorage = orderingConstraints.current_storage_used_lbs;
  const maxStorage = orderingConstraints.max_storage_capacity_lbs;
  const storagePercentage = Math.min(100, Math.round((totalCurrentStorage / maxStorage) * 100));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      
      {/* Metric 1: Projected Revenue Protected */}
      <div className="neu-card neu-card-hover p-5 rounded-2xl relative overflow-hidden group">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
            Revenue Impact
          </span>
          <span className="flex items-center text-[11px] font-mono font-bold text-emerald-400 neu-well-sm px-2 py-0.5 rounded-md border border-emerald-500/20">
            <ArrowUpRight className="w-3 h-3 mr-0.5" />
            ROI +{overall_metrics.projected_roi_percent}%
          </span>
        </div>
        <div className="flex items-baseline space-x-2">
          <span className="text-2xl font-bold tracking-tight text-white tabular-nums">
            ${overall_metrics.total_projected_revenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-400 flex items-center">
          <span className="text-emerald-400 font-medium mr-1">Recommended spend:</span>
          <span className="tabular-nums font-mono text-slate-300">${overall_metrics.total_spend_recommended.toFixed(2)}</span>
        </p>
      </div>

      {/* Metric 2: Stockout Prevention / Risk */}
      <div className="neu-card neu-card-hover p-5 rounded-2xl relative overflow-hidden group">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
            Stockout Threat Index
          </span>
          {criticalItemsCount > 0 ? (
            <span className="flex items-center text-[11px] font-mono font-bold text-rose-400 neu-well-sm px-2 py-0.5 rounded-md border border-rose-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mr-1.5 animate-pulse" />
              {criticalItemsCount} Critical
            </span>
          ) : (
            <span className="flex items-center text-[11px] font-mono font-bold text-emerald-400 neu-well-sm px-2 py-0.5 rounded-md border border-emerald-500/20">
              <ShieldCheck className="w-3 h-3 mr-1" /> Safe
            </span>
          )}
        </div>
        <div className="flex items-baseline space-x-2">
          <span className="text-2xl font-bold tracking-tight text-white tabular-nums">
            {overall_metrics.total_shortfall_units}{' '}
            <span className="text-xs font-normal text-slate-400">units at risk</span>
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-400">
          {criticalItemsCount > 0
            ? 'Immediate order placement required before shift start'
            : 'Sufficient inventory buffer across all items'}
        </p>
      </div>

      {/* Metric 3: Food Waste Prevented */}
      <div className="neu-card neu-card-hover p-5 rounded-2xl relative overflow-hidden group">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
            Waste Loss Prevented
          </span>
          <span className="flex items-center text-[11px] font-mono font-bold text-teal-400 neu-well-sm px-2 py-0.5 rounded-md border border-teal-500/20">
            <Sparkles className="w-3 h-3 mr-1" /> FIFO Aligned
          </span>
        </div>
        <div className="flex items-baseline space-x-2">
          <span className="text-2xl font-bold tracking-tight text-teal-300 tabular-nums">
            ${overall_metrics.estimated_waste_cost_saved.toFixed(2)}
          </span>
          <span className="text-xs font-medium text-slate-400 tabular-nums">
            ({overall_metrics.total_waste_units_prevented} u saved)
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-400">
          Dynamic decay curve matching expected dinner velocity
        </p>
      </div>

      {/* Metric 4: Storage Capacity & Budget */}
      <div className="neu-card neu-card-hover p-5 rounded-2xl relative overflow-hidden group">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
            Storage Load
          </span>
          <span className="text-xs font-mono font-bold text-purple-300 tabular-nums neu-well-sm px-2 py-0.5 rounded-md border border-purple-500/20">
            {storagePercentage}% Used
          </span>
        </div>
        
        {/* Storage progress bar with recessed tactile channel */}
        <div className="w-full neu-well rounded-full h-2 overflow-hidden mb-2 p-0.5">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              storagePercentage > 85
                ? 'bg-rose-500 shadow-sm'
                : storagePercentage > 70
                ? 'bg-amber-500 shadow-sm'
                : 'bg-purple-500 shadow-sm'
            }`}
            style={{ width: `${storagePercentage}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="tabular-nums font-mono text-[11px]">{totalCurrentStorage} / {maxStorage} lbs</span>
          <span className="font-medium text-slate-200 tabular-nums font-mono text-[11px]">
            ${overall_metrics.remaining_budget_dollars.toFixed(0)} budget left
          </span>
        </div>
      </div>

    </div>
  );
};
