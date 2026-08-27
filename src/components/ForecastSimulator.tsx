import React, { useState } from 'react';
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
  Plus,
  Trash2,
  Package,
  ShieldCheck,
  User,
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
  const [newPromoName, setNewPromoName] = useState<string>('');
  const [newPromoDiscount, setNewPromoDiscount] = useState<string>('15');
  const [isAddingPromo, setIsAddingPromo] = useState<boolean>(false);

  const [newEventName, setNewEventName] = useState<string>('');
  const [newEventDist, setNewEventDist] = useState<string>('1.5');
  const [newEventImpact, setNewEventImpact] = useState<'lower' | 'neutral' | 'higher'>('higher');
  const [isAddingEvent, setIsAddingEvent] = useState<boolean>(false);

  // Add Promotion Handler
  const handleAddPromotion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPromoName.trim()) return;
    const discount = Math.max(1, Math.min(90, Number(newPromoDiscount) || 15));
    const newPromo: Promotion = {
      id: `promo-${Date.now()}`,
      name: newPromoName.trim(),
      discount_percent: discount,
      expected_impact: `+${Math.round(discount * 2.0)}% volume uplift`,
      active: true,
      provenance: 'user',
    };
    onChangePromotions([...promotions, newPromo]);
    setNewPromoName('');
    setNewPromoDiscount('15');
    setIsAddingPromo(false);
  };

  // Toggle Promo
  const handleTogglePromo = (index: number) => {
    const updated = promotions.map((p, idx) =>
      idx === index ? { ...p, active: !p.active } : p
    );
    onChangePromotions(updated);
  };

  // Delete Promo
  const handleDeletePromo = (index: number) => {
    onChangePromotions(promotions.filter((_, idx) => idx !== index));
  };

  // Add Event Handler
  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventName.trim()) return;
    const dist = Math.max(0.1, Number(newEventDist) || 1.0);
    const newEv: EventContext = {
      id: `event-${Date.now()}`,
      name: newEventName.trim(),
      distance_miles: dist,
      expected_foot_traffic_impact: newEventImpact,
      category: 'Local Event',
      provenance: 'user',
    };
    onChangeEvents([...events, newEv]);
    setNewEventName('');
    setNewEventDist('1.5');
    setIsAddingEvent(false);
  };

  // Delete Event
  const handleDeleteEvent = (index: number) => {
    onChangeEvents(events.filter((_, idx) => idx !== index));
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
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white tracking-tight">
                Contextual Levers & Operational Sandbox
              </h2>
              <span className="px-2 py-0.5 text-[9px] font-mono font-semibold neu-well text-cyan-400 border border-cyan-500/20 rounded-md">
                [User Controlled]
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Tweak situational variables, marketing campaigns, and kitchen staffing. AI dynamically recalculates demand matrices based on your adjustments.
            </p>
          </div>
        </div>

        <button
          onClick={onResetToDefaults}
          className="neu-btn text-xs font-medium text-slate-300 hover:text-white px-3.5 py-1.5 rounded-xl self-start sm:self-auto cursor-pointer"
        >
          Reset to Baseline
        </button>
      </div>

      {/* Simulator Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Variable 1: Weather & Temperature */}
        <div className="neu-well p-4 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <Sun className="w-3.5 h-3.5" /> Weather Lever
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
                <option value="Sunny">☀️ Sunny (High Dine-In Foot Traffic)</option>
                <option value="Rainy">🌧️ Rainy (+16% Delivery Volume Surge)</option>
                <option value="Stormy">⛈️ Stormy (-12% Dine-in Traffic)</option>
                <option value="Heatwave">🔥 Heatwave (Extreme 95°F+)</option>
                <option value="Cloudy">⛅ Cloudy (Standard Baseline)</option>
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
                className="w-full cursor-pointer accent-cyan-400"
              />
            </div>
          </div>
        </div>

        {/* Variable 2: Staffing Level */}
        <div className="neu-well p-4 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Staffing Capacity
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
                <span className="text-[11px]">Scheduled Line Cooks</span>
                <span className="font-mono font-bold text-slate-200">
                  {staffing.scheduled_staff} / {staffing.typical_staff} staff
                </span>
              </div>
              <input
                type="range"
                min="4"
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
                className="w-full cursor-pointer accent-purple-400"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  onChangeStaffing({
                    ...staffing,
                    scheduled_staff: Math.max(1, staffing.typical_staff - 2),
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
                Full Line
              </button>
            </div>
          </div>
        </div>

        {/* Variable 3: Active Promotions */}
        <div className="neu-well p-4 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" /> Promotions ({promotions.filter((p) => p.active).length} active)
            </span>
            <button
              onClick={() => setIsAddingPromo(!isAddingPromo)}
              className="text-[10px] text-amber-400 hover:text-amber-300 flex items-center gap-0.5 cursor-pointer font-mono font-semibold"
            >
              <Plus className="w-3 h-3" /> Add Promo
            </button>
          </div>

          {/* Add Promo Mini-Form */}
          {isAddingPromo ? (
            <form onSubmit={handleAddPromotion} className="space-y-2 mb-2 p-2.5 rounded-lg bg-black/30 border border-amber-500/30 animate-fadeIn">
              <input
                type="text"
                placeholder="Promo Name (e.g. 2-for-1)"
                value={newPromoName}
                onChange={(e) => setNewPromoName(e.target.value)}
                className="w-full neu-input text-xs px-2 py-1 text-white"
                required
              />
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="5"
                  max="80"
                  value={newPromoDiscount}
                  onChange={(e) => setNewPromoDiscount(e.target.value)}
                  className="w-20 neu-input text-xs px-2 py-1 text-white font-mono"
                  placeholder="% Off"
                  required
                />
                <button
                  type="submit"
                  className="neu-btn-primary px-3 py-1 text-xs font-semibold text-white rounded-lg flex-1"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddingPromo(false)}
                  className="neu-btn px-2 py-1 text-xs text-slate-400 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : null}

          {/* Promotions List */}
          <div className="space-y-2 max-h-36 overflow-y-auto no-scrollbar">
            {promotions.length === 0 ? (
              <p className="text-[11px] text-slate-500 font-mono italic">No promotions active.</p>
            ) : (
              promotions.map((promo, idx) => (
                <div
                  key={promo.id || idx}
                  className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02] border border-white/[0.05]"
                >
                  <label className="flex items-center space-x-2 cursor-pointer truncate mr-2">
                    <input
                      type="checkbox"
                      checked={promo.active}
                      onChange={() => handleTogglePromo(idx)}
                      className="rounded accent-amber-400"
                    />
                    <span className={`text-xs truncate ${promo.active ? 'text-white font-semibold' : 'text-slate-500 line-through'}`}>
                      {promo.name}
                    </span>
                  </label>

                  <div className="flex items-center space-x-1.5 shrink-0">
                    <span className="text-[10px] font-mono text-amber-400 font-bold bg-amber-500/10 px-1.5 py-0.2 rounded border border-amber-500/20">
                      {promo.discount_percent}% off
                    </span>
                    <button
                      onClick={() => handleDeletePromo(idx)}
                      className="text-slate-500 hover:text-rose-400 p-0.5 cursor-pointer"
                      title="Remove promo"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Variable 4: External Events */}
        <div className="neu-well p-4 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Nearby Events ({events.length})
            </span>
            <button
              onClick={() => setIsAddingEvent(!isAddingEvent)}
              className="text-[10px] text-emerald-400 hover:text-emerald-300 flex items-center gap-0.5 cursor-pointer font-mono font-semibold"
            >
              <Plus className="w-3 h-3" /> Add Event
            </button>
          </div>

          {/* Add Event Mini-Form */}
          {isAddingEvent ? (
            <form onSubmit={handleAddEvent} className="space-y-2 mb-2 p-2.5 rounded-lg bg-black/30 border border-emerald-500/30 animate-fadeIn">
              <input
                type="text"
                placeholder="Event (e.g. Stadium Concert)"
                value={newEventName}
                onChange={(e) => setNewEventName(e.target.value)}
                className="w-full neu-input text-xs px-2 py-1 text-white"
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newEventImpact}
                  onChange={(e) => setNewEventImpact(e.target.value as any)}
                  className="neu-input text-xs px-2 py-1 text-white"
                >
                  <option value="higher">Surge (+15%)</option>
                  <option value="lower">Divert (-10%)</option>
                  <option value="neutral">Neutral</option>
                </select>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="10"
                  value={newEventDist}
                  onChange={(e) => setNewEventDist(e.target.value)}
                  className="neu-input text-xs px-2 py-1 text-white font-mono"
                  placeholder="Miles"
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="neu-btn-primary px-3 py-1 text-xs font-semibold text-white rounded-lg flex-1">
                  Save
                </button>
                <button type="button" onClick={() => setIsAddingEvent(false)} className="neu-btn px-2 py-1 text-xs text-slate-400 rounded-lg">
                  Cancel
                </button>
              </div>
            </form>
          ) : null}

          {/* Events List */}
          <div className="space-y-2 max-h-36 overflow-y-auto no-scrollbar">
            {events.length === 0 ? (
              <p className="text-[11px] text-slate-500 font-mono italic">No external events nearby.</p>
            ) : (
              events.map((ev, idx) => (
                <div
                  key={ev.id || idx}
                  className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02] border border-white/[0.05]"
                >
                  <div className="truncate mr-2">
                    <div className="text-xs font-semibold text-white truncate">{ev.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{ev.distance_miles} miles away</div>
                  </div>

                  <div className="flex items-center space-x-1.5 shrink-0">
                    <span
                      className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border ${
                        ev.expected_foot_traffic_impact === 'higher'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : ev.expected_foot_traffic_impact === 'lower'
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                          : 'bg-slate-500/10 text-slate-400 border-slate-500/30'
                      }`}
                    >
                      {ev.expected_foot_traffic_impact === 'higher'
                        ? '+Surge'
                        : ev.expected_foot_traffic_impact === 'lower'
                        ? '-Divert'
                        : 'Neutral'}
                    </span>
                    <button
                      onClick={() => handleDeleteEvent(idx)}
                      className="text-slate-500 hover:text-rose-400 p-0.5 cursor-pointer"
                      title="Remove event"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
