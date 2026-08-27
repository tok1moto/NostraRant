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
      <div className="glass-panel glass-panel-hover p-5 rounded-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <DollarSign className="w-16 h-16 text-emerald-400" />
        </div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">
            Projected Revenue Impact
          </span>
          <span className="flex items-center text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
            <ArrowUpRight className="w-3 h-3 mr-0.5" />
            ROI +{overall_metrics.projected_roi_percent}%
          </span>
        </div>
        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-extrabold tracking-tight text-white">
            ${overall_metrics.total_projected_revenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-400 flex items-center">
          <span className="text-emerald-400 font-medium mr-1">Recommended spend:</span> ${overall_metrics.total_spend_recommended.toFixed(2)}
        </p>
      </div>

      {/* Metric 2: Stockout Prevention / Risk */}
      <div className="glass-panel glass-panel-hover p-5 rounded-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <AlertTriangle className="w-16 h-16 text-amber-400" />
        </div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">
            Stockout Threat Index
          </span>
          {criticalItemsCount > 0 ? (
            <span className="flex items-center text-xs font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20 animate-pulse">
              {criticalItemsCount} Critical Items
            </span>
          ) : (
            <span className="flex items-center text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              <ShieldCheck className="w-3 h-3 mr-1" /> Safe
            </span>
          )}
        </div>
        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-extrabold tracking-tight text-white">
            {overall_metrics.total_shortfall_units}{' '}
            <span className="text-base font-normal text-slate-400">units at risk</span>
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-400">
          {criticalItemsCount > 0
            ? 'Immediate order placement required before shift start'
            : 'Sufficient inventory buffer across all items'}
        </p>
      </div>

      {/* Metric 3: Food Waste Prevented */}
      <div className="glass-panel glass-panel-hover p-5 rounded-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <Leaf className="w-16 h-16 text-teal-400" />
        </div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">
            Waste Loss Prevented
          </span>
          <span className="flex items-center text-xs font-bold text-teal-300 bg-teal-500/10 px-2 py-0.5 rounded-full border border-teal-500/20">
            <Sparkles className="w-3 h-3 mr-0.5" /> FIFO Aligned
          </span>
        </div>
        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-extrabold tracking-tight text-teal-300">
            ${overall_metrics.estimated_waste_cost_saved.toFixed(2)}
          </span>
          <span className="text-xs font-medium text-slate-400">
            ({overall_metrics.total_waste_units_prevented} units saved)
          </span>
        </div>
        <p className="mt-2 text-xs text-slate-400">
          Dynamic decay curve matching expected dinner velocity
        </p>
      </div>

      {/* Metric 4: Storage Capacity & Budget */}
      <div className="glass-panel glass-panel-hover p-5 rounded-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
          <Layers className="w-16 h-16 text-purple-400" />
        </div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">
            Storage & Budget Load
          </span>
          <span className="text-xs font-bold text-purple-300">
            {storagePercentage}% Used
          </span>
        </div>
        
        {/* Storage progress bar */}
        <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden mb-2">
          <div
            className={`h-2.5 rounded-full transition-all duration-500 ${
              storagePercentage > 85
                ? 'bg-rose-500'
                : storagePercentage > 70
                ? 'bg-amber-500'
                : 'bg-purple-500'
            }`}
            style={{ width: `${storagePercentage}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>{totalCurrentStorage} / {maxStorage} lbs storage</span>
          <span className="font-semibold text-slate-200">
            ${overall_metrics.remaining_budget_dollars.toFixed(0)} budget left
          </span>
        </div>
      </div>

    </div>
  );
};
