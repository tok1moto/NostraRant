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
  Sun,
  Moon,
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
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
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
  theme,
  onToggleTheme,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.05] bg-[#0B0F17]/90 backdrop-blur-xl">
      <div className="max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="flex items-center justify-between h-20 gap-3">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3.5 shrink-0">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl neu-well flex items-center justify-center border border-emerald-500/20 text-emerald-400">
                <Sparkles className="w-5 h-5 text-emerald-400" />
              </div>
              <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold tracking-tight text-white">
                  NostraRant
                </span>
                <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider font-mono font-semibold rounded-md neu-well text-emerald-400 border border-emerald-500/20">
                  AI v2.4
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Restaurant Supply Chain & Inventory Demand Forecaster
              </p>
            </div>
          </div>

          {/* Center: Restaurant & Date Controls */}
          <div className="hidden lg:flex items-center space-x-2.5 neu-well p-1.5 rounded-xl">
            {/* Restaurant Selector */}
            <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg neu-well-sm text-xs">
              <Building2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <select
                aria-label="Select Restaurant"
                value={currentRestaurant.id}
                onChange={(e) => onSelectRestaurant(e.target.value)}
                className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="rest_grill_house">The Grill House (BBQ)</option>
                <option value="rest_sakura_sushi">Sakura Sushi Lounge</option>
                <option value="rest_bella_napoli">Trattoria Bella Napoli</option>
              </select>
            </div>

            {/* Date Input */}
            <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg neu-well-sm text-xs">
              <Calendar className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <input
                aria-label="Prediction Date"
                type="date"
                value={predictionDate}
                onChange={(e) => onChangeDate(e.target.value)}
                className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none cursor-pointer"
              />
            </div>

            {/* Day of Week */}
            <div className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg neu-well-sm text-xs">
              <select
                aria-label="Prediction Day of Week"
                value={predictionDay}
                onChange={(e) => onChangeDay(e.target.value as DayOfWeek)}
                className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none cursor-pointer"
              >
                {DAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center space-x-2">
            
            {/* Theme Toggle (Light/Dark Mode) */}
            <button
              onClick={onToggleTheme}
              className="p-2 rounded-xl neu-btn text-amber-400 hover:text-amber-300 text-xs font-medium cursor-pointer transition-all"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle Light/Dark Theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400 hover:rotate-45 transition-transform" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700 hover:-rotate-12 transition-transform" />
              )}
            </button>

            {/* Run Forecast Button */}
            <button
              onClick={onRunForecast}
              disabled={isRecalculating}
              className="flex items-center space-x-2 px-3.5 py-2 neu-btn-primary rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
              title="Run Real-time AI Forecast"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRecalculating ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Forecast Now</span>
            </button>

            {/* 1-Click Purchase Order */}
            <button
              onClick={onOpenPoModal}
              className="flex items-center space-x-2 px-3 py-2 neu-btn text-slate-200 hover:text-white text-xs font-medium rounded-xl cursor-pointer"
              title="View & Export Purchase Orders"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">PO Order</span>
            </button>

            {/* Raw JSON Inspector / Prompt Mode */}
            <button
              onClick={onOpenJsonModal}
              className="flex items-center space-x-2 px-3 py-2 neu-btn text-slate-200 hover:text-white text-xs font-medium rounded-xl cursor-pointer"
              title="Open Raw JSON Prompt & Payload Inspector"
            >
              <FileCode className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden md:inline">JSON Schema</span>
            </button>

            {/* Gemini API Key */}
            <button
              onClick={onOpenApiKeyModal}
              className={`p-2 rounded-xl text-xs font-medium cursor-pointer ${
                hasApiKey
                  ? 'neu-btn text-purple-400 border-purple-500/30'
                  : 'neu-btn text-slate-400 hover:text-white'
              }`}
              title={hasApiKey ? 'Live Gemini AI Connected' : 'Configure Gemini API Key'}
            >
              <Key className="w-3.5 h-3.5" />
            </button>

            {/* AI Copilot Drawer Toggle */}
            <button
              onClick={onToggleCopilot}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer ${
                isCopilotOpen
                  ? 'neu-btn-active text-emerald-300'
                  : 'neu-btn text-slate-300 hover:text-white'
              }`}
              title="Toggle AI Manager Copilot"
            >
              <Bot className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">AI Copilot</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
