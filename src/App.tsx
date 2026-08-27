import React, { useState, useMemo, useCallback } from 'react';
import {
  Sparkles,
  Bot,
  FileCode,
  ShoppingBag,
  TrendingUp,
  ShieldCheck,
  Zap,
  Info,
  CheckCircle2,
  Package,
} from 'lucide-react';
import confetti from 'canvas-confetti';

import {
  DayOfWeek,
  InputPayload,
  ItemAnalysisResult,
  WeatherForecast,
  StaffingContext,
  Promotion,
  EventContext,
  OrderingConstraints,
} from './types/supplyChain';
import {
  THE_GRILL_HOUSE_PAYLOAD,
  PRESET_RESTAURANTS,
} from './core/mockData';
import { runFullSupplyChainOptimization } from './core/forecastingEngine';
import { geminiService } from './services/geminiService';

import { Header } from './components/Header';
import { KpiMetrics } from './components/KpiMetrics';
import { ForecastSimulator } from './components/ForecastSimulator';
import { DemandChart } from './components/Charts/DemandChart';
import { InventoryTable } from './components/InventoryTable';
import { JsonPayloadModal } from './components/JsonPayloadModal';
import { PurchaseOrderModal } from './components/PurchaseOrderModal';
import { ApiKeyModal } from './components/ApiKeyModal';
import { AiCopilot } from './components/AiCopilot';

export function App() {
  // Theme state ('dark' | 'light')
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('nostrarant_theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return 'dark';
  });

  // Sync theme with documentElement
  React.useEffect(() => {
    document.documentElement.classList.remove('dark', 'light');
    document.documentElement.classList.add(theme);
    localStorage.setItem('nostrarant_theme', theme);
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // Active payload state
  const [currentPayload, setCurrentPayload] = useState<InputPayload>(THE_GRILL_HOUSE_PAYLOAD);
  const [isRecalculating, setIsRecalculating] = useState<boolean>(false);
  const [hasApiKey, setHasApiKey] = useState<boolean>(!!geminiService.getApiKey());

  // Modal visibility states
  const [isJsonModalOpen, setIsJsonModalOpen] = useState<boolean>(false);
  const [isPoModalOpen, setIsPoModalOpen] = useState<boolean>(false);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState<boolean>(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState<boolean>(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Compute live supply chain optimization results
  const optimizationResult = useMemo(() => {
    return runFullSupplyChainOptimization(currentPayload);
  }, [currentPayload]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // Restaurant Switcher
  const handleSelectRestaurant = (id: string) => {
    const found = PRESET_RESTAURANTS.find((r) => r.restaurant.id === id);
    if (found) {
      setCurrentPayload(JSON.parse(JSON.stringify(found)));
      showNotification(`Switched profile to ${found.restaurant.name}`);
    }
  };

  // Date and Day changes
  const handleChangeDate = (date: string) => {
    const d = new Date(date);
    const days: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayOfWeek = days[d.getUTCDay()] || 'Thursday';
    setCurrentPayload((prev) => ({
      ...prev,
      prediction_date: date,
      prediction_day_of_week: dayOfWeek,
    }));
  };

  const handleChangeDay = (day: DayOfWeek) => {
    setCurrentPayload((prev) => ({
      ...prev,
      prediction_day_of_week: day,
    }));
  };

  // Contextual factors updates
  const handleChangeWeather = (w: WeatherForecast) => {
    setCurrentPayload((prev) => ({
      ...prev,
      contextual_factors: { ...prev.contextual_factors, weather_forecast: w },
    }));
  };

  const handleChangeStaffing = (s: StaffingContext) => {
    setCurrentPayload((prev) => ({
      ...prev,
      contextual_factors: { ...prev.contextual_factors, staffing: s },
    }));
  };

  const handleChangePromotions = (promos: Promotion[]) => {
    setCurrentPayload((prev) => ({
      ...prev,
      contextual_factors: { ...prev.contextual_factors, promotions: promos },
    }));
  };

  const handleChangeEvents = (evts: EventContext[]) => {
    setCurrentPayload((prev) => ({
      ...prev,
      contextual_factors: { ...prev.contextual_factors, events: evts },
    }));
  };

  const handleChangeConstraints = (c: OrderingConstraints) => {
    setCurrentPayload((prev) => ({
      ...prev,
      ordering_constraints: c,
    }));
  };

  const handleResetToDefaults = () => {
    const found = PRESET_RESTAURANTS.find((r) => r.restaurant.id === currentPayload.restaurant.id) || THE_GRILL_HOUSE_PAYLOAD;
    setCurrentPayload(JSON.parse(JSON.stringify(found)));
    showNotification('Reset environmental factors to baseline');
  };

  // Run Forecast Action
  const handleRunForecast = () => {
    setIsRecalculating(true);
    setTimeout(() => {
      setIsRecalculating(false);
      showNotification('AI Forecast refreshed with current situational factors');
    }, 450);
  };

  // Place single item order
  const handlePlaceSingleOrder = (item: ItemAnalysisResult) => {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 },
    });
    showNotification(`Requisition queued for ${item.item_name} (${item.recommendation.suggested_order_quantity} units)`);
    setIsPoModalOpen(true);
  };

  // Update on-hand stock
  const handleUpdateStock = (itemId: string, newStock: number) => {
    setCurrentPayload((prev) => {
      const updatedSnapshot = prev.inventory_snapshot.map((item) =>
        item.item_id === itemId ? { ...item, current_stock: Math.max(0, newStock) } : item
      );
      return {
        ...prev,
        inventory_snapshot: updatedSnapshot,
      };
    });
    showNotification(`Stock updated for ${itemId}`);
  };

  // Custom JSON apply
  const handleApplyCustomPayload = (newPayload: InputPayload) => {
    setCurrentPayload(newPayload);
    setIsJsonModalOpen(false);
    showNotification('Custom JSON payload applied successfully!');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F17] text-slate-100 relative selection:bg-emerald-500/20 selection:text-emerald-300">
      
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-2.5 px-4 py-3 neu-raised rounded-xl text-xs text-white backdrop-blur-md animate-fadeIn border border-emerald-500/30">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-medium">{notification}</span>
        </div>
      )}

      {/* Header */}
      <Header
        currentRestaurant={currentPayload.restaurant}
        onSelectRestaurant={handleSelectRestaurant}
        predictionDate={currentPayload.prediction_date}
        onChangeDate={handleChangeDate}
        predictionDay={currentPayload.prediction_day_of_week}
        onChangeDay={handleChangeDay}
        onOpenJsonModal={() => setIsJsonModalOpen(true)}
        onOpenPoModal={() => setIsPoModalOpen(true)}
        onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
        onToggleCopilot={() => setIsCopilotOpen(!isCopilotOpen)}
        isCopilotOpen={isCopilotOpen}
        onRunForecast={handleRunForecast}
        isRecalculating={isRecalculating}
        hasApiKey={hasApiKey}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* Main Content Area - Full-width Widescreen Layout */}
      <main className="flex-1 max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6">
        
        {/* Top Shift Status & Quick Action Bar */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl neu-card neu-card-hover">
          <div className="flex items-center space-x-3.5">
            <div className="p-2.5 rounded-xl neu-well flex items-center justify-center text-emerald-400 border border-emerald-500/20">
              <Zap className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-white tracking-tight">
                  Active Shift Forecast: <span className="text-slate-200 font-semibold">{currentPayload.prediction_day_of_week}, {currentPayload.prediction_date}</span>
                </h1>
                <span className="text-[10px] font-mono uppercase tracking-wider font-semibold px-2 py-0.5 rounded-md neu-well text-emerald-400 border border-emerald-500/20">
                  {currentPayload.restaurant.name}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Situational inputs active: Weather, price elasticity, kitchen staffing & Bayesian safety margins.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2.5">
            <button
              onClick={() => setIsJsonModalOpen(true)}
              className="neu-btn text-xs font-medium px-3.5 py-2 rounded-xl text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5 cursor-pointer"
            >
              <FileCode className="w-3.5 h-3.5 text-cyan-400" />
              <span>Prompt JSON Tester</span>
            </button>
            <button
              onClick={() => setIsCopilotOpen(true)}
              className="neu-btn text-xs font-medium px-3.5 py-2 rounded-xl text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5 text-emerald-400" />
              <span>Ask AI Strategist</span>
            </button>
          </div>
        </div>

        {/* Executive KPI Ticker Cards */}
        <KpiMetrics
          optimizationResult={optimizationResult}
          orderingConstraints={currentPayload.ordering_constraints}
        />

        {/* Dynamic What-If Simulation Sandbox */}
        <ForecastSimulator
          weather={currentPayload.contextual_factors.weather_forecast}
          onChangeWeather={handleChangeWeather}
          staffing={currentPayload.contextual_factors.staffing}
          onChangeStaffing={handleChangeStaffing}
          promotions={currentPayload.contextual_factors.promotions}
          onChangePromotions={handleChangePromotions}
          events={currentPayload.contextual_factors.events}
          onChangeEvents={handleChangeEvents}
          constraints={currentPayload.ordering_constraints}
          onChangeConstraints={handleChangeConstraints}
          onResetToDefaults={handleResetToDefaults}
        />

        {/* Demand Curves & Historical Variance Analytics */}
        <DemandChart
          historicalData={currentPayload.historical_data.past_30_days}
          optimizationResult={optimizationResult}
          inventorySnapshot={currentPayload.inventory_snapshot}
          theme={theme}
        />

        {/* Multi-Item Supply & Inventory Matrix */}
        <InventoryTable
          optimizationResult={optimizationResult}
          inventorySnapshot={currentPayload.inventory_snapshot}
          predictionDate={currentPayload.prediction_date}
          onPlaceSingleOrder={handlePlaceSingleOrder}
          onUpdateStock={handleUpdateStock}
        />

      </main>

      {/* Footer */}
      <footer className="w-full border-t border-white/[0.04] bg-[#0A0E16] py-6 mt-12 text-xs text-slate-500">
        <div className="max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-300">NostraRant</span>
            <span>—</span>
            <span>Intelligent Restaurant Supply Chain Optimization Platform</span>
          </div>
          <div className="flex items-center space-x-3 text-slate-400 text-[11px]">
            <span>Deterministic & AI Hybrid Engine</span>
            <span>•</span>
            <span>Bayesian Safety Buffers</span>
            <span>•</span>
            <span>Zero Food Waste Mission</span>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <JsonPayloadModal
        isOpen={isJsonModalOpen}
        onClose={() => setIsJsonModalOpen(false)}
        currentPayload={currentPayload}
        analysisResults={optimizationResult.items}
        onApplyCustomPayload={handleApplyCustomPayload}
      />

      <PurchaseOrderModal
        isOpen={isPoModalOpen}
        onClose={() => setIsPoModalOpen(false)}
        payload={currentPayload}
        optimizationResult={optimizationResult}
      />

      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
        onKeyUpdated={() => setHasApiKey(!!geminiService.getApiKey())}
      />

      <AiCopilot
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
        payload={currentPayload}
        optimizationResult={optimizationResult}
        onOpenJsonModal={() => setIsJsonModalOpen(true)}
      />

    </div>
  );
}

export default App;
