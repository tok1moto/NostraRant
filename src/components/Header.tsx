import React from 'react';
import {
  ShoppingBag,
  FileCode,
  Key,
  Bot,
  Calendar,
  Building2,
  RefreshCw,
  Sun,
  Moon,
  Utensils,
  TrendingUp,
  Truck,
  History,
} from 'lucide-react';
import { DayOfWeek, RestaurantProfile } from '../types/supplyChain';
import { DbHealthStatus } from '../types/database';
import { DbConnectionStatus } from './DbConnectionStatus';

interface HeaderProps {
  currentRestaurant: RestaurantProfile;
  predictionDate: string;
  onChangeDate: (date: string) => void;
  predictionDay: DayOfWeek;
  onChangeDay: (day: DayOfWeek) => void;
  onOpenJsonModal: () => void;
  onOpenPoModal: () => void;
  onOpenApiKeyModal: () => void;
  onOpenMenuModal: () => void;
  onOpenSalesModal: () => void;
  onOpenSupplierModal: () => void;
  onOpenMovementModal: () => void;
  onToggleCopilot: () => void;
  isCopilotOpen: boolean;
  onRunForecast: () => void;
  isRecalculating: boolean;
  hasApiKey: boolean;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  health: DbHealthStatus;
  onRefreshHealth: () => void;
  onResetData: () => Promise<void>;
}

const DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const Header: React.FC<HeaderProps> = ({
  currentRestaurant,
  predictionDate,
  onChangeDate,
  predictionDay,
  onChangeDay,
  onOpenJsonModal,
  onOpenPoModal,
  onOpenApiKeyModal,
  onOpenMenuModal,
  onOpenSalesModal,
  onOpenSupplierModal,
  onOpenMovementModal,
  onToggleCopilot,
  isCopilotOpen,
  onRunForecast,
  isRecalculating,
  hasApiKey,
  theme,
  onToggleTheme,
  health,
  onRefreshHealth,
  onResetData,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.05] bg-[#0B0F17]/90 backdrop-blur-xl">
      <div className="max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="flex items-center justify-between h-20 gap-3">

          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 shrink-0">
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold tracking-tight text-white">
                  NostraRant
                </span>
                <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider font-mono font-semibold rounded-md neu-well text-emerald-400 border border-emerald-500/20">
                  PostgreSQL Core
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                User-Input-First Restaurant Supply Chain & Demand Forecaster
              </p>
            </div>
          </div>

          {/* Center: Operational Nav Items & Date Controls */}
          <div className="hidden lg:flex items-center space-x-2">
            {/* Operational Modals Navigation */}
            <div className="flex items-center space-x-1.5 neu-well p-1.5 rounded-xl">
              <button
                onClick={onOpenMenuModal}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg neu-btn text-xs font-semibold text-amber-300 hover:text-white cursor-pointer"
                title="Manage Dishes, Menu Catalog & Recipe Consumption"
              >
                <Utensils className="w-3.5 h-3.5 text-amber-400" />
                <span>Menu & Recipes</span>
              </button>

              <button
                onClick={onOpenSalesModal}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg neu-btn text-xs font-semibold text-emerald-300 hover:text-white cursor-pointer"
                title="View & Record Historical Daily Sales Data"
              >
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                <span>Sales History</span>
              </button>

              <button
                onClick={onOpenMovementModal}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg neu-btn text-xs font-semibold text-cyan-300 hover:text-white cursor-pointer"
                title="Record Stock Movements & View Audit Trail"
              >
                <History className="w-3.5 h-3.5 text-cyan-400" />
                <span>Stock Movements</span>
              </button>

              <button
                onClick={onOpenSupplierModal}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg neu-btn text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                title="Manage Purveyors, Delivery Lead Times & MOQs"
              >
                <Truck className="w-3.5 h-3.5 text-cyan-400" />
                <span>Suppliers</span>
              </button>
            </div>

            {/* Date Input */}
            <div className="flex items-center space-x-2 px-3 py-2 rounded-xl neu-well text-xs">
              <Calendar className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <input
                aria-label="Prediction Date"
                type="date"
                value={predictionDate}
                onChange={(e) => onChangeDate(e.target.value)}
                className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none cursor-pointer"
              />
            </div>
          </div>

          {/* Right: Actions & PostgreSQL Status */}
          <div className="flex items-center space-x-2">

            {/* Live Database Connection Badge */}
            <DbConnectionStatus
              health={health}
              onRefreshHealth={onRefreshHealth}
              onResetData={onResetData}
            />

            {/* Theme Toggle */}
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

            {/* Refresh Forecast */}
            <button
              onClick={onRunForecast}
              disabled={isRecalculating}
              className="flex items-center space-x-2 px-3.5 py-2 neu-btn-primary rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
              title="Run Real-time Forecast from PostgreSQL"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRecalculating ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh Forecast</span>
            </button>

            {/* Purchase Order Modal */}
            <button
              onClick={onOpenPoModal}
              className="flex items-center space-x-2 px-3 py-2 neu-btn text-slate-200 hover:text-white text-xs font-medium rounded-xl cursor-pointer"
              title="View & Manage Purchase Orders"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">PO Orders</span>
            </button>

            {/* AI Copilot Drawer Toggle */}
            <button
              onClick={onToggleCopilot}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer ${isCopilotOpen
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

