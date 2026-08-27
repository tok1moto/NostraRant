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
import { TrendingUp, BarChart3, PieChart, ShieldAlert, LineChart } from 'lucide-react';
import { FullSupplyChainOptimizationResult, HistoricalDayRecord, InventoryItem } from '../../types/supplyChain';
import { EmptyState } from '../EmptyState';

interface DemandChartProps {
  historicalData: HistoricalDayRecord[];
  optimizationResult: FullSupplyChainOptimizationResult;
  inventorySnapshot: InventoryItem[];
  theme?: 'dark' | 'light';
  onOpenSalesModal?: () => void;
  onOpenAddModal?: () => void;
}

export const DemandChart: React.FC<DemandChartProps> = ({
  historicalData,
  optimizationResult,
  inventorySnapshot,
  theme = 'dark',
  onOpenSalesModal,
  onOpenAddModal,
}) => {
  const isLight = theme === 'light';

  // If no items in database, display clean empty state
  if (optimizationResult.items.length === 0) {
    return (
      <div className="neu-card rounded-2xl p-6 mb-6">
        <EmptyState
          icon={<LineChart className="w-6 h-6 text-emerald-400" />}
          title="Demand Visualizer Ready"
          description="Once you store ingredients and record daily sales in PostgreSQL, NostraRant will plot your historical consumption curves and compound demand projections here."
          actionLabel="+ Record Sales Data"
          onAction={onOpenSalesModal}
          secondaryActionLabel="+ Add Ingredients"
          onSecondaryAction={onOpenAddModal}
        />
      </div>
    );
  }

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

  const tooltipStyles = isLight
    ? {
        backgroundColor: '#EDF3FB',
        borderColor: 'rgba(255, 255, 255, 0.95)',
        borderRadius: '0.75rem',
        fontSize: '11px',
        boxShadow: '6px 6px 16px rgba(162, 175, 196, 0.55), -4px -4px 10px rgba(255, 255, 255, 0.95)',
        color: '#0F172A',
      }
    : {
        backgroundColor: '#111622',
        borderColor: 'rgba(255, 255, 255, 0.08)',
        borderRadius: '0.75rem',
        fontSize: '11px',
        boxShadow: '6px 6px 16px rgba(0,0,0,0.6), -4px -4px 10px rgba(255,255,255,0.025)',
        color: '#F1F5F9',
      };

  const gridStroke = isLight ? 'rgba(0, 0, 0, 0.06)' : 'rgba(255, 255, 255, 0.04)';
  const axisStroke = isLight ? '#64748b' : '#64748b';

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
      
      {/* Chart 1: Historical Sales Trend & AI Forecast Curve */}
      <div className="neu-card rounded-2xl p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2 tracking-tight">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              Demand Velocity & AI Forecast Curve
            </h4>
            <p className="text-xs text-slate-400">
              30-day historical unit sales with today's Bayesian multi-factor adjusted prediction.
            </p>
          </div>
          <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-md neu-well-sm text-emerald-400 border border-emerald-500/20">
            {primaryItem?.item_name || 'Primary Protein'}
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={historicalPoints} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="actualGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="forecastGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis dataKey="name" stroke={axisStroke} tick={{ fontSize: 10 }} tickLine={false} />
              <YAxis stroke={axisStroke} tick={{ fontSize: 10 }} tickLine={false} />
              <Tooltip contentStyle={tooltipStyles} />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
              <Area
                type="monotone"
                dataKey="actual"
                name="Historical Actual (lbs)"
                stroke="#06b6d4"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#actualGradient)"
              />
              <Area
                type="monotone"
                dataKey="forecast"
                name="AI Prediction (lbs)"
                stroke="#10b981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#forecastGradient)"
                dot={{ r: 5, fill: '#10b981', stroke: isLight ? '#EDF3FB' : '#111622', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: On-Hand Stock vs. Projected Demand */}
      <div className="neu-card rounded-2xl p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2 tracking-tight">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              Stock vs. Projected Demand Gap
            </h4>
            <p className="text-xs text-slate-400">
              Direct inventory comparison highlighting shortfalls and automated replenishment levels.
            </p>
          </div>
          <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-md neu-well-sm text-cyan-400 border border-cyan-500/20">
            Multi-Item Matrix
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={itemComparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis dataKey="name" stroke={axisStroke} tick={{ fontSize: 10 }} tickLine={false} />
              <YAxis stroke={axisStroke} tick={{ fontSize: 10 }} tickLine={false} />
              <Tooltip contentStyle={tooltipStyles} />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
              <Bar dataKey="currentStock" name="Current Stock" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="projectedDemand" name="Projected Demand" fill="#fbbf24" radius={[4, 4, 0, 0]} />
              <Bar dataKey="suggestedOrder" name="Recommended Order" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};
