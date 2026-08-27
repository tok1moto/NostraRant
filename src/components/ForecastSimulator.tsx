import React from 'react';
import {
  CloudRain,
  Sun,
  Users,
  Tag,
  MapPin,
  Clock,
  Sliders,
  DollarSign,
  Zap,
  Info,
  Flame,
} from 'lucide-react';
import {
  WeatherCondition,
  WeatherForecast,
  StaffingContext,
  Promotion,
  EventContext,
  OrderingConstraints,
} from '../types/supplyChain';

interface ForecastSimulatorProps {
  weather: WeatherForecast;
  onChangeWeather: (w: WeatherForecast) => void;
  staffing: StaffingContext;
  onChangeStaffing: (s: StaffingContext) => void;
  promotions: Promotion[];
  onChangePromotions: (p: Promotion[]) => void;
  events: EventContext[];
  onChangeEvents: (e: EventContext[]) => void;
  constraints: OrderingConstraints;
  onChangeConstraints: (c: OrderingConstraints) => void;
  onResetToDefaults: () => void;
}

export const ForecastSimulator: React.FC<ForecastSimulatorProps> = ({
  weather,
  onChangeWeather,
  staffing,
  onChangeStaffing,
  promotions,
  onChangePromotions,
  events,
  onChangeEvents,
  constraints,
  onChangeConstraints,
  onResetToDefaults,
}) => {
  const currentPromo = promotions[0] || {
    name: 'Chef Special',
    discount_percent: 15,
    active: true,
  };

  const currentEvent = events[0] || {
    name: 'Local Event',
    distance_miles: 2.0,
    expected_foot_traffic_impact: 'lower',
  };

  return (
    <div className="neu-card rounded-2xl p-5 mb-6 relative overflow-hidden">
      
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-white/[0.05]">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl neu-well text-cyan-400 border border-cyan-500/20">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2 tracking-tight">
              Contextual Factor Sandbox & Simulation Sandbox
              <span className="px-2 py-0.5 text-[9px] font-mono font-semibold neu-well text-emerald-400 border border-emerald-500/20 rounded-md">
                Live Reactive
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Adjust environmental variables, kitchen constraints, and marketing levers to simulate demand shocks in real-time.
            </p>
          </div>
        </div>

        <button
          onClick={onResetToDefaults}
          className="neu-btn text-xs font-medium text-slate-300 hover:text-white px-3.5 py-1.5 rounded-xl self-start sm:self-auto cursor-pointer"
        >
          Reset Baseline
        </button>
      </div>

      {/* Simulator Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Variable 1: Weather & Temperature */}
        <div className="neu-well p-4 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5" /> Weather
            </span>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-md neu-well-sm text-slate-300 border border-white/[0.04]">
              {weather.temperature_f}°F
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 block">Condition</label>
              <select
                aria-label="Weather Condition"
                value={weather.condition}
                onChange={(e) => {
                  const cond = e.target.value as WeatherCondition;
                  const rain = cond === 'Rainy' ? 80 : cond === 'Stormy' ? 95 : 10;
                  onChangeWeather({ ...weather, condition: cond, chance_of_rain: rain });
                }}
                className="w-full text-xs font-medium neu-input rounded-xl p-2.5 cursor-pointer"
              >
                <option value="Sunny">☀️ Sunny (Warm / High Dine-In)</option>
                <option value="Rainy">🌧️ Rainy (+15-20% Delivery Surge)</option>
                <option value="Stormy">⛈️ Stormy (-12% Dine-in)</option>
                <option value="Heatwave">🔥 Heatwave (Extreme 95°F+)</option>
                <option value="Cloudy">⛅ Cloudy (Moderate)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span className="text-[11px]">Rain Probability</span>
                <span className="font-mono font-bold text-slate-200">{weather.chance_of_rain}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={weather.chance_of_rain}
                onChange={(e) => onChangeWeather({ ...weather, chance_of_rain: Number(e.target.value) })}
                className="w-full cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Variable 2: Staffing Level */}
        <div className="neu-well p-4 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Staffing
            </span>
            <span
              className={`text-xs font-mono font-semibold px-2 py-0.5 rounded-md capitalize neu-well-sm border ${
                staffing.impact === 'understaffed'
                  ? 'text-rose-400 border-rose-500/30'
                  : staffing.impact === 'overstaffed'
                  ? 'text-emerald-400 border-emerald-500/30'
                  : 'text-slate-300 border-white/[0.04]'
              }`}
            >
              {staffing.impact}
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span className="text-[11px]">Active Line Staff</span>
                <span className="font-mono font-bold text-slate-200">
                  {staffing.scheduled_staff} / {staffing.typical_staff} staff
                </span>
              </div>
              <input
                type="range"
                min="8"
                max="20"
                step="1"
                value={staffing.scheduled_staff}
                onChange={(e) => {
                  const scheduled = Number(e.target.value);
                  const impact =
                    scheduled < staffing.typical_staff
                      ? 'understaffed'
                      : scheduled > staffing.typical_staff
                      ? 'overstaffed'
                      : 'full';
                  onChangeStaffing({ ...staffing, scheduled_staff: scheduled, impact });
                }}
                className="w-full cursor-pointer"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  onChangeStaffing({
                    ...staffing,
                    scheduled_staff: staffing.typical_staff - 2,
                    impact: 'understaffed',
                  })
                }
                className={`flex-1 text-[11px] py-1.5 rounded-lg font-medium cursor-pointer transition-all ${
                  staffing.impact === 'understaffed'
                    ? 'neu-btn-active text-rose-400 font-semibold'
                    : 'neu-btn text-slate-400 hover:text-white'
                }`}
              >
                Understaffed
              </button>
              <button
                type="button"
                onClick={() =>
                  onChangeStaffing({
                    ...staffing,
                    scheduled_staff: staffing.typical_staff,
                    impact: 'full',
                  })
                }
                className={`flex-1 text-[11px] py-1.5 rounded-lg font-medium cursor-pointer transition-all ${
                  staffing.impact === 'full'
                    ? 'neu-btn-active text-emerald-400 font-semibold'
                    : 'neu-btn text-slate-400 hover:text-white'
                }`}
              >
                Full Shift
              </button>
            </div>
          </div>
        </div>

        {/* Variable 3: Active Promotions & Discounts */}
        <div className="neu-well p-4 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" /> Promo Boost
            </span>
            
            {/* Tactile Toggle Switch */}
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={currentPromo.active}
                onChange={(e) => {
                  const updated = [{ ...currentPromo, active: e.target.checked }];
                  onChangePromotions(updated);
                }}
                className="sr-only peer"
              />
              <div className="w-9 h-5 neu-well-sm rounded-full peer peer-checked:bg-amber-500/20 peer-checked:after:translate-x-4 peer-checked:after:border-amber-400 peer-checked:after:bg-amber-400 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:rounded-full after:h-4 after:w-4 after:transition-all after:shadow-sm"></div>
            </label>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span className="text-[11px]">Discount Level</span>
                <span className="font-mono font-bold text-amber-300">
                  {currentPromo.active ? `${currentPromo.discount_percent}% Off` : 'Disabled'}
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="40"
                step="5"
                disabled={!currentPromo.active}
                value={currentPromo.discount_percent}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  const updated = [
                    {
                      ...currentPromo,
                      discount_percent: val,
                      expected_impact: `${Math.round(val * 1.8)}% higher volume`,
                    },
                  ];
                  onChangePromotions(updated);
                }}
                className={`w-full cursor-pointer ${
                  !currentPromo.active ? 'opacity-30 cursor-not-allowed' : ''
                }`}
              />
            </div>

            <div className="text-[11px] text-slate-400 truncate">
              {currentPromo.active ? (
                <span className="text-emerald-400 font-medium">
                  +{(currentPromo.discount_percent * 1.8).toFixed(0)}% projected demand surge
                </span>
              ) : (
                <span>No promotional multiplier applied</span>
              )}
            </div>
          </div>
        </div>

        {/* Variable 4: Local Events & Foot Traffic */}
        <div className="neu-well p-4 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Nearby Event
            </span>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-md neu-well-sm text-slate-300 border border-white/[0.04]">
              {currentEvent.distance_miles} mi
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1 block">Traffic Profile</label>
              <select
                aria-label="Event Impact"
                value={currentEvent.expected_foot_traffic_impact}
                onChange={(e) => {
                  const impact = e.target.value as 'lower' | 'neutral' | 'higher';
                  onChangeEvents([
                    {
                      ...currentEvent,
                      expected_foot_traffic_impact: impact,
                    },
                  ]);
                }}
                className="w-full text-xs font-medium neu-input rounded-xl p-2.5 cursor-pointer"
              >
                <option value="lower">🎪 Food Festival (-5% to -12% Foot Traffic)</option>
                <option value="higher">🏟️ Sports Arena Surge (+15% Demand)</option>
                <option value="neutral">🏢 Neutral Traffic (Standard)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span className="text-[11px]">Event Radius</span>
                <span className="font-mono font-bold text-slate-200">{currentEvent.distance_miles} mi</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="5.0"
                step="0.2"
                value={currentEvent.distance_miles}
                onChange={(e) => {
                  const dist = Number(e.target.value);
                  onChangeEvents([{ ...currentEvent, distance_miles: dist }]);
                }}
                className="w-full cursor-pointer"
              />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
