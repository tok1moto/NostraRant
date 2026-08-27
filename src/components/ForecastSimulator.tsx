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
    <div className="glass-panel rounded-2xl p-5 mb-6 border border-white/10 relative overflow-hidden">
      
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-white/10">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              Contextual Factor Sandbox & Multi-Variable Simulator
              <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-md">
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
          className="text-xs font-medium text-slate-400 hover:text-white px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 transition-colors border border-white/5 self-start sm:self-auto cursor-pointer"
        >
          Reset Baseline
        </button>
      </div>

      {/* Simulator Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Variable 1: Weather & Temperature */}
        <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <Sun className="w-4 h-4" /> Weather Forecast
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
              {weather.temperature_f}°F
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-[11px] text-slate-400 mb-1 block">Condition</label>
              <select
                aria-label="Weather Condition"
                value={weather.condition}
                onChange={(e) => {
                  const cond = e.target.value as WeatherCondition;
                  const rain = cond === 'Rainy' ? 80 : cond === 'Stormy' ? 95 : 10;
                  onChangeWeather({ ...weather, condition: cond, chance_of_rain: rain });
                }}
                className="w-full text-xs font-medium bg-slate-800 text-white rounded-lg p-2 border border-white/10 focus:border-cyan-400 focus:outline-none cursor-pointer"
              >
                <option value="Sunny">☀️ Sunny (Warm / Dining Out)</option>
                <option value="Rainy">🌧️ Rainy (+15-20% Delivery Surge)</option>
                <option value="Stormy">⛈️ Stormy (-12% Dine-in)</option>
                <option value="Heatwave">🔥 Heatwave (Extreme 95°F+)</option>
                <option value="Cloudy">⛅ Cloudy (Moderate)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Rain Chance</span>
                <span className="font-semibold text-slate-200">{weather.chance_of_rain}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={weather.chance_of_rain}
                onChange={(e) => onChangeWeather({ ...weather, chance_of_rain: Number(e.target.value) })}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Variable 2: Staffing Level */}
        <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
              <Users className="w-4 h-4" /> Kitchen Staffing
            </span>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded capitalize ${
                staffing.impact === 'understaffed'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : staffing.impact === 'overstaffed'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-300'
              }`}
            >
              {staffing.impact}
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Scheduled Staff</span>
                <span className="font-semibold text-slate-200">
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
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer"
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
                className={`flex-1 text-[11px] py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  staffing.impact === 'understaffed'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Understaffed (-10%)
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
                className={`flex-1 text-[11px] py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  staffing.impact === 'full'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Full (100%)
              </button>
            </div>
          </div>
        </div>

        {/* Variable 3: Active Promotions & Discounts */}
        <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Tag className="w-4 h-4" /> Active Promo
            </span>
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
              <div className="w-8 h-4 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-amber-500"></div>
            </label>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Discount Level</span>
                <span className="font-semibold text-amber-300">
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
                className={`w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer ${
                  !currentPromo.active ? 'opacity-40 cursor-not-allowed' : ''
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
        <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <MapPin className="w-4 h-4" /> Nearby Events
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
              {currentEvent.distance_miles} miles
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-[11px] text-slate-400 mb-1 block">Event Impact</label>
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
                className="w-full text-xs font-medium bg-slate-800 text-white rounded-lg p-2 border border-white/10 focus:border-emerald-400 focus:outline-none cursor-pointer"
              >
                <option value="lower">🎪 Food Festival (-5% to -12% Foot Traffic)</option>
                <option value="higher">🏟️ Sports Arena Surge (+15% Demand)</option>
                <option value="neutral">🏢 Neutral Traffic (Standard)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Event Distance</span>
                <span className="font-semibold text-slate-200">{currentEvent.distance_miles} mi</span>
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
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
