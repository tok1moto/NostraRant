import React from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { TrendingUp, BarChart3, PieChart, ShieldAlert } from 'lucide-react';
import { FullSupplyChainOptimizationResult, HistoricalDayRecord, InventoryItem } from '../../types/supplyChain';

interface DemandChartProps {
  historicalData: HistoricalDayRecord[];
  optimizationResult: FullSupplyChainOptimizationResult;
  inventorySnapshot: InventoryItem[];
}

export const DemandChart: React.FC<DemandChartProps> = ({
  historicalData,
  optimizationResult,
  inventorySnapshot,
}) => {
  // Chart 1 data: Historical sales trend leading into today's prediction
  const primaryItem = optimizationResult.items[0];
  const historicalPoints = historicalData.map((d) => ({
    name: `${d.date.slice(5)} (${d.day_of_week.slice(0, 3)})`,
    actual: d.units_sold,
    forecast: null as number | null,
    weather: d.weather,
  }));

  if (primaryItem) {
    historicalPoints.push({
      name: `Today (${optimizationResult.prediction_date.slice(5)})`,
      actual: null as any,
      forecast: primaryItem.prediction.forecast_demand_units,
      weather: 'Forecast',
    });
  }

  // Chart 2 data: Current Stock vs Forecast Demand per item
  const itemComparisonData = optimizationResult.items.map((item) => {
    const raw = inventorySnapshot.find((i) => i.item_id === item.item_id);
    return {
      name: item.item_name.length > 14 ? item.item_name.slice(0, 14) + '...' : item.item_name,
      currentStock: item.inventory_analysis.current_stock,
      projectedDemand: item.prediction.forecast_demand_units,
      suggestedOrder: item.recommendation.suggested_order_quantity,
      shortfall: item.inventory_analysis.shortfall,
      unit: raw?.unit || 'units',
    };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      
      {/* Chart 1: Historical Sales Trend & AI Forecast Curve */}
      <div className="glass-panel rounded-2xl p-5 border border-white/10 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              Demand Velocity & AI Forecast Horizon
            </h4>
            <p className="text-xs text-slate-400">
              30-day historical unit volume with today's multi-factor adjusted prediction.
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
            {primaryItem?.item_name || 'Primary Protein'}
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={historicalPoints} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="actualGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="forecastGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f293d" vertical={false} />
              <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
              <Area
                type="monotone"
                dataKey="actual"
                name="Historical Actual (lbs)"
                stroke="#06b6d4"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#actualGradient)"
              />
              <Area
                type="monotone"
                dataKey="forecast"
                name="AI Prediction (lbs)"
                stroke="#10b981"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#forecastGradient)"
                dot={{ r: 6, fill: '#10b981', stroke: '#ffffff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: On-Hand Stock vs. Projected Demand */}
      <div className="glass-panel rounded-2xl p-5 border border-white/10 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              Stock vs. Projected Demand Gap Analysis
            </h4>
            <p className="text-xs text-slate-400">
              Immediate comparison highlighting inventory shortfalls and recommended replenishment.
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
            Multi-Item Matrix
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={itemComparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f293d" vertical={false} />
              <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 10 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
              <Bar dataKey="currentStock" name="Current Stock" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="projectedDemand" name="Projected Demand" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="suggestedOrder" name="Recommended Order" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};
