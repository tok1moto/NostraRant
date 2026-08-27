import React from 'react';
import {
  Sparkles,
  ShoppingBag,
  FileCode,
  Key,
  Bot,
  Calendar,
  Building2,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import { DayOfWeek, RestaurantProfile } from '../types/supplyChain';

interface HeaderProps {
  currentRestaurant: RestaurantProfile;
  onSelectRestaurant: (id: string) => void;
  predictionDate: string;
  onChangeDate: (date: string) => void;
  predictionDay: DayOfWeek;
  onChangeDay: (day: DayOfWeek) => void;
  onOpenJsonModal: () => void;
  onOpenPoModal: () => void;
  onOpenApiKeyModal: () => void;
  onToggleCopilot: () => void;
  isCopilotOpen: boolean;
  onRunForecast: () => void;
  isRecalculating: boolean;
  hasApiKey: boolean;
}

const DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const Header: React.FC<HeaderProps> = ({
  currentRestaurant,
  onSelectRestaurant,
  predictionDate,
  onChangeDate,
  predictionDay,
  onChangeDay,
  onOpenJsonModal,
  onOpenPoModal,
  onOpenApiKeyModal,
  onToggleCopilot,
  isCopilotOpen,
  onRunForecast,
  isRecalculating,
  hasApiKey,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#080C14]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3.5">
            <div className="relative">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-400 to-cyan-400 flex items-center justify-center shadow-glow-emerald">
                <Sparkles className="w-6 h-6 text-black" />
              </div>
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-emerald-400">
                  NostraRant
                </span>
                <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  AI v2.4
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                Restaurant Supply Chain & Inventory Demand Forecaster
              </p>
            </div>
          </div>

          {/* Center: Restaurant & Date Controls */}
          <div className="hidden lg:flex items-center space-x-3 bg-slate-900/60 p-1.5 rounded-xl border border-white/5 shadow-inner">
            {/* Restaurant Selector */}
            <div className="flex items-center space-x-2 px-3 py-1.5 bg-slate-800/60 rounded-lg border border-white/5">
              <Building2 className="w-4 h-4 text-emerald-400" />
              <select
                aria-label="Select Restaurant"
                value={currentRestaurant.id}
                onChange={(e) => onSelectRestaurant(e.target.value)}
                className="bg-transparent text-sm font-medium text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="rest_grill_house" className="bg-slate-900 text-white">The Grill House (BBQ)</option>
                <option value="rest_sakura_sushi" className="bg-slate-900 text-white">Sakura Sushi Lounge</option>
                <option value="rest_bella_napoli" className="bg-slate-900 text-white">Trattoria Bella Napoli</option>
              </select>
            </div>

            {/* Date Input */}
            <div className="flex items-center space-x-2 px-3 py-1.5 bg-slate-800/60 rounded-lg border border-white/5">
              <Calendar className="w-4 h-4 text-cyan-400" />
              <input
                aria-label="Prediction Date"
                type="date"
                value={predictionDate}
                onChange={(e) => onChangeDate(e.target.value)}
                className="bg-transparent text-sm font-medium text-slate-200 focus:outline-none cursor-pointer"
              />
            </div>

            {/* Day of Week */}
            <div className="flex items-center space-x-1.5 px-2 py-1 bg-slate-800/60 rounded-lg border border-white/5">
              <select
                aria-label="Prediction Day of Week"
                value={predictionDay}
                onChange={(e) => onChangeDay(e.target.value as DayOfWeek)}
                className="bg-transparent text-sm font-medium text-slate-200 focus:outline-none cursor-pointer"
              >
                {DAYS.map((d) => (
                  <option key={d} value={d} className="bg-slate-900 text-white">
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center space-x-2.5">
            
            {/* Run Forecast Button */}
            <button
              onClick={onRunForecast}
              disabled={isRecalculating}
              className="flex items-center space-x-2 px-3.5 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-semibold text-sm rounded-xl transition-all shadow-glow-emerald hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer"
              title="Run Real-time AI Forecast"
            >
              <RefreshCw className={`w-4 h-4 ${isRecalculating ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Forecast Now</span>
            </button>

            {/* 1-Click Purchase Order */}
            <button
              onClick={onOpenPoModal}
              className="flex items-center space-x-2 px-3 py-2 bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 hover:text-white text-sm font-medium rounded-xl border border-white/10 transition-all hover:border-emerald-500/30 cursor-pointer"
              title="View & Export Purchase Orders"
            >
              <ShoppingBag className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">PO Order</span>
            </button>

            {/* Raw JSON Inspector / Prompt Mode */}
            <button
              onClick={onOpenJsonModal}
              className="flex items-center space-x-2 px-3 py-2 bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 hover:text-white text-sm font-medium rounded-xl border border-white/10 transition-all hover:border-cyan-500/30 cursor-pointer"
              title="Open Raw JSON Prompt & Payload Inspector"
            >
              <FileCode className="w-4 h-4 text-cyan-400" />
              <span className="hidden md:inline">JSON Schema</span>
            </button>

            {/* Gemini API Key */}
            <button
              onClick={onOpenApiKeyModal}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                hasApiKey
                  ? 'bg-purple-500/10 border-purple-500/30 text-purple-400 hover:bg-purple-500/20'
                  : 'bg-slate-800/80 border-white/10 text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
              title={hasApiKey ? 'Live Gemini AI Connected' : 'Configure Gemini API Key'}
            >
              <Key className="w-4 h-4" />
            </button>

            {/* AI Copilot Drawer Toggle */}
            <button
              onClick={onToggleCopilot}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                isCopilotOpen
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-glow-emerald'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white border border-white/10 hover:bg-slate-700'
              }`}
              title="Toggle AI Manager Copilot"
            >
              <Bot className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">AI Copilot</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
