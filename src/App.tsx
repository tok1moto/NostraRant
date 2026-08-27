import React, { useState, useMemo, useCallback, useEffect } from 'react';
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
  Utensils,
  Truck,
  History,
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
  InventoryItem,
  DataAnomaly,
  RestaurantProfile,
} from './types/supplyChain';

import {
  DbRestaurant,
  DbSupplier,
  DbIngredient,
  DbInventoryMovement,
  DbMenuItem,
  DbSalesRecord,
  DbPurchaseOrder,
  DbForecastResponse,
  DbHealthStatus,
  InventoryMovementType,
} from './types/database';

import { runFullSupplyChainOptimization } from './core/forecastingEngine';
import { generateDataHealthReport } from './core/dataValidation';
import { apiClient } from './services/apiClient';
import { geminiService } from './services/geminiService';

import { Header } from './components/Header';
import { DataValidationBanner } from './components/DataValidationBanner';
import { KpiMetrics } from './components/KpiMetrics';
import { ForecastSimulator } from './components/ForecastSimulator';
import { DemandChart } from './components/Charts/DemandChart';
import { InventoryTable } from './components/InventoryTable';
import { ItemEditorModal } from './components/ItemEditorModal';
import { MenuRecipeModal } from './components/MenuRecipeModal';
import { SalesHistoryModal } from './components/SalesHistoryModal';
import { InventoryMovementModal } from './components/InventoryMovementModal';
import { SupplierModal } from './components/SupplierModal';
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
  useEffect(() => {
    document.documentElement.classList.remove('dark', 'light');
    document.documentElement.classList.add(theme);
    localStorage.setItem('nostrarant_theme', theme);
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // PostgreSQL Entity States (Central Source of Truth)
  const [restaurant, setRestaurant] = useState<RestaurantProfile>({
    id: 'rest_main',
    name: 'My Restaurant',
    cuisine_type: 'Culinary Operations',
    avg_covers_per_day: 0,
    address: 'PostgreSQL Operational Database',
  });

  const [predictionDate, setPredictionDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [predictionDay, setPredictionDay] = useState<DayOfWeek>(() => {
    const days: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[new Date().getDay()] || 'Thursday';
  });

  const [ingredients, setIngredients] = useState<DbIngredient[]>([]);
  const [menuItems, setMenuItems] = useState<DbMenuItem[]>([]);
  const [salesRecords, setSalesRecords] = useState<DbSalesRecord[]>([]);
  const [suppliers, setSuppliers] = useState<DbSupplier[]>([]);
  const [movements, setMovements] = useState<DbInventoryMovement[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<DbPurchaseOrder[]>([]);
  const [dbHealth, setDbHealth] = useState<DbHealthStatus>({ connected: false, message: 'Connecting to PostgreSQL...' });

  // Situational Context Controls (What-if levers)
  const [weather, setWeather] = useState<WeatherForecast>({
    condition: 'Sunny',
    temperature_f: 74,
    chance_of_rain: 10,
  });

  const [staffing, setStaffing] = useState<StaffingContext>({
    scheduled_staff: 8,
    typical_staff: 8,
    impact: 'full',
  });

  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [events, setEvents] = useState<EventContext[]>([]);
  const [constraints, setConstraints] = useState<OrderingConstraints>({
    max_storage_capacity_lbs: 500,
    current_storage_used_lbs: 0,
    budget_available_dollars: 1500,
    preferred_suppliers: [],
  });

  // UI / Modal States
  const [isItemEditorOpen, setIsItemEditorOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const [isMenuModalOpen, setIsMenuModalOpen] = useState<boolean>(false);
  const [isSalesModalOpen, setIsSalesModalOpen] = useState<boolean>(false);
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState<boolean>(false);
  const [isMovementModalOpen, setIsMovementModalOpen] = useState<boolean>(false);
  const [selectedMovementIngId, setSelectedMovementIngId] = useState<string | undefined>(undefined);

  const [isJsonModalOpen, setIsJsonModalOpen] = useState<boolean>(false);
  const [isPoModalOpen, setIsPoModalOpen] = useState<boolean>(false);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState<boolean>(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState<boolean>(false);

  const [isRecalculating, setIsRecalculating] = useState<boolean>(false);
  const [hasApiKey, setHasApiKey] = useState<boolean>(!!geminiService.getApiKey());
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // Load all operational data from PostgreSQL
  const loadDatabaseData = async () => {
    try {
      const [hRes, rRes, ingRes, mRes, sRes, supRes, movRes, poRes] = await Promise.allSettled([
        apiClient.getHealth(),
        apiClient.getRestaurant(),
        apiClient.getIngredients(),
        apiClient.getMenuItems(),
        apiClient.getSales(),
        apiClient.getSuppliers(),
        apiClient.getMovements(),
        apiClient.getPurchaseOrders(),
      ]);

      if (hRes.status === 'fulfilled') setDbHealth(hRes.value);
      if (rRes.status === 'fulfilled' && rRes.value.restaurant) {
        setRestaurant({
          id: rRes.value.restaurant.id,
          name: rRes.value.restaurant.name,
          cuisine_type: rRes.value.restaurant.cuisine_type,
          avg_covers_per_day: rRes.value.restaurant.avg_covers_per_day,
          address: rRes.value.restaurant.address || 'PostgreSQL Operational Database',
        });
      }
      if (ingRes.status === 'fulfilled') setIngredients(ingRes.value.ingredients || []);
      if (mRes.status === 'fulfilled') setMenuItems(mRes.value.menu_items || []);
      if (sRes.status === 'fulfilled') setSalesRecords(sRes.value.sales || []);
      if (supRes.status === 'fulfilled') setSuppliers(supRes.value.suppliers || []);
      if (movRes.status === 'fulfilled') setMovements(movRes.value.movements || []);
      if (poRes.status === 'fulfilled') setPurchaseOrders(poRes.value.purchase_orders || []);
    } catch (err: any) {
      console.error('Failed to load database data:', err);
    }
  };

  // Initial load
  useEffect(() => {
    loadDatabaseData();
  }, []);

  // Transform PostgreSQL DbIngredient into Frontend InventoryItem for optimization engine
  const inventorySnapshot: InventoryItem[] = useMemo(() => {
    return ingredients.map((ing) => ({
      item_id: ing.id,
      item_name: ing.name,
      current_stock: Number(ing.current_stock),
      unit: ing.unit,
      spoilage_date: ing.spoilage_date || new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0],
      unit_cost: Number(ing.unit_cost),
      selling_price: Number(ing.selling_price),
      category: ing.category,
      min_safety_stock_percent: Number(ing.min_safety_stock_percent || 0.2),
    }));
  }, [ingredients]);

  // Aggregate historical sales records into daily historical consumption data
  const historicalData = useMemo(() => {
    if (salesRecords.length === 0) return [];
    
    // Group sales records by date
    const dateMap = new Map<string, number>();
    for (const s of salesRecords) {
      const d = s.sales_date ? s.sales_date.split('T')[0] : '';
      if (d) {
        dateMap.set(d, (dateMap.get(d) || 0) + Number(s.quantity_sold));
      }
    }

    const days: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return Array.from(dateMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([dateStr, units]) => {
        const dObj = new Date(dateStr);
        const dayOfWeek: DayOfWeek = days[dObj.getUTCDay()] || 'Thursday';
        return {
          date: dateStr,
          day_of_week: dayOfWeek,
          units_sold: units,
          weather: 'Sunny' as const,
          staff_level: 'full' as const,
          promo_active: false,
          was_holiday: false,
        };
      });
  }, [salesRecords]);

  // Construct active InputPayload entirely from verified PostgreSQL data
  const currentPayload: InputPayload = useMemo(() => {
    const totalStorageUsed = inventorySnapshot.reduce((sum, i) => sum + i.current_stock, 0);

    const totalHistoricalUnits = historicalData.reduce((sum, h) => sum + h.units_sold, 0);
    const avgUnits = historicalData.length > 0 ? Math.round(totalHistoricalUnits / historicalData.length) : 0;
    const maxUnits = historicalData.length > 0 ? Math.max(...historicalData.map((h) => h.units_sold)) : 0;
    const minUnits = historicalData.length > 0 ? Math.min(...historicalData.map((h) => h.units_sold)) : 0;

    return {
      restaurant,
      prediction_date: predictionDate,
      prediction_day_of_week: predictionDay,
      inventory_snapshot: inventorySnapshot,
      contextual_factors: {
        weather_forecast: weather,
        staffing,
        promotions,
        events,
      },
      historical_data: {
        past_30_days: historicalData,
        past_90_days_summary: {
          avg_daily_units: avgUnits,
          max_daily_units: maxUnits,
          min_daily_units: minUnits,
          std_deviation: 0,
        },
      },
      ordering_constraints: {
        ...constraints,
        current_storage_used_lbs: totalStorageUsed,
      },
    };
  }, [restaurant, predictionDate, predictionDay, inventorySnapshot, weather, staffing, promotions, events, historicalData, constraints]);

  // Run Deterministic + AI Hybrid Forecasting Engine
  const optimizationResult = useMemo(() => {
    return runFullSupplyChainOptimization(currentPayload);
  }, [currentPayload]);

  // Compute Data Health Report & Detected Anomalies
  const healthReport = useMemo(() => {
    return generateDataHealthReport(currentPayload, optimizationResult);
  }, [currentPayload, optimizationResult]);

  // Date and Day changes
  const handleChangeDate = (date: string) => {
    const d = new Date(date);
    const days: DayOfWeek[] = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayOfWeek = days[d.getUTCDay()] || 'Thursday';
    setPredictionDate(date);
    setPredictionDay(dayOfWeek);
  };

  const handleChangeDay = (day: DayOfWeek) => {
    setPredictionDay(day);
  };

  // Run Forecast Action
  const handleRunForecast = () => {
    setIsRecalculating(true);
    loadDatabaseData();
    setTimeout(() => {
      setIsRecalculating(false);
      showNotification('Forecast refreshed with verified PostgreSQL database data.');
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

  // Inline Stock Update
  const handleUpdateStock = async (itemId: string, newStock: number) => {
    try {
      const ing = ingredients.find((i) => i.id === itemId);
      if (ing) {
        await apiClient.recordMovement({
          ingredient_id: itemId,
          movement_type: 'ADJUSTMENT',
          quantity: newStock,
          notes: 'Inline stock edit from inventory matrix',
        });
        await loadDatabaseData();
        showNotification(`Stock count committed to PostgreSQL for ${ing.name}`);
      }
    } catch (err: any) {
      showNotification(`Failed to update stock: ${err.message}`);
    }
  };

  // Open Ingredient Modals
  const handleOpenAddIngredient = () => {
    setEditingItem(null);
    setIsItemEditorOpen(true);
  };

  const handleOpenEditIngredient = (item: InventoryItem) => {
    setEditingItem(item);
    setIsItemEditorOpen(true);
  };

  // Save / Update Ingredient to PostgreSQL
  const handleSaveIngredient = async (savedItem: InventoryItem) => {
    try {
      const dbPayload: Partial<DbIngredient> = {
        id: savedItem.item_id,
        name: savedItem.item_name,
        category: savedItem.category,
        unit: savedItem.unit,
        current_stock: savedItem.current_stock,
        min_stock_level: Math.round(savedItem.current_stock * (savedItem.min_safety_stock_percent || 0.2)),
        shelf_life_days: 7,
        spoilage_date: savedItem.spoilage_date,
        unit_cost: savedItem.unit_cost,
        selling_price: savedItem.selling_price,
        min_safety_stock_percent: savedItem.min_safety_stock_percent,
      };

      const exists = ingredients.some((i) => i.id === savedItem.item_id);
      if (exists) {
        await apiClient.updateIngredient(savedItem.item_id, dbPayload);
        showNotification(`Updated ${savedItem.item_name} in PostgreSQL.`);
      } else {
        await apiClient.createIngredient(dbPayload);
        showNotification(`Added ${savedItem.item_name} to PostgreSQL.`);
      }
      setIsItemEditorOpen(false);
      await loadDatabaseData();
    } catch (err: any) {
      showNotification(`Error saving ingredient: ${err.message}`);
    }
  };

  // Delete Ingredient from PostgreSQL
  const handleDeleteIngredient = async (itemId: string) => {
    try {
      await apiClient.deleteIngredient(itemId);
      setIsItemEditorOpen(false);
      await loadDatabaseData();
      showNotification(`Removed ingredient from PostgreSQL.`);
    } catch (err: any) {
      showNotification(`Error deleting ingredient: ${err.message}`);
    }
  };

  // Fix Anomaly Shortcut
  const handleFixAnomaly = (anomaly: DataAnomaly) => {
    if (anomaly.target_id) {
      const target = inventorySnapshot.find((i) => i.item_id === anomaly.target_id);
      if (target) {
        handleOpenEditIngredient(target);
        return;
      }
    }
    setIsCopilotOpen(true);
  };

  // Open Movement Modal
  const handleOpenMovementModal = (ingredientId?: string) => {
    setSelectedMovementIngId(ingredientId);
    setIsMovementModalOpen(true);
  };

  // Record Stock Movement to PostgreSQL
  const handleRecordMovement = async (params: {
    ingredient_id: string;
    movement_type: InventoryMovementType;
    quantity: number;
    notes?: string;
  }) => {
    const res = await apiClient.recordMovement(params);
    await loadDatabaseData();
    showNotification(res.message);
  };

  // Menu Items & Recipes Handlers
  const handleSaveMenuItem = async (menuItem: Partial<DbMenuItem>) => {
    const res = await apiClient.saveMenuItem(menuItem);
    await loadDatabaseData();
    showNotification(res.message);
  };

  const handleDeleteMenuItem = async (id: string) => {
    const res = await apiClient.deleteMenuItem(id);
    await loadDatabaseData();
    showNotification(res.message);
  };

  // Sales History Handlers
  const handleRecordSale = async (sale: Partial<DbSalesRecord>) => {
    const res = await apiClient.recordSale(sale);
    await loadDatabaseData();
    showNotification(res.message);
  };

  const handleBulkImportSales = async (records: Partial<DbSalesRecord>[]) => {
    const res = await apiClient.bulkImportSales(records);
    await loadDatabaseData();
    showNotification(res.message);
  };

  const handleDeleteSale = async (id: string) => {
    const res = await apiClient.deleteSale(id);
    await loadDatabaseData();
    showNotification(res.message);
  };

  // Supplier Handlers
  const handleSaveSupplier = async (supplier: Partial<DbSupplier>) => {
    if (supplier.id) {
      const res = await apiClient.updateSupplier(supplier.id, supplier);
      showNotification(res.message);
    } else {
      const res = await apiClient.createSupplier(supplier);
      showNotification(res.message);
    }
    await loadDatabaseData();
  };

  const handleDeleteSupplier = async (id: string) => {
    const res = await apiClient.deleteSupplier(id);
    await loadDatabaseData();
    showNotification(res.message);
  };

  // Safe Reset Database
  const handleResetDatabase = async () => {
    try {
      const res = await apiClient.resetData();
      await loadDatabaseData();
      showNotification(res.message);
    } catch (err: any) {
      showNotification(`Reset failed: ${err.message}`);
    }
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

      {/* Top Header */}
      <Header
        currentRestaurant={restaurant}
        predictionDate={predictionDate}
        onChangeDate={handleChangeDate}
        predictionDay={predictionDay}
        onChangeDay={handleChangeDay}
        onOpenJsonModal={() => setIsJsonModalOpen(true)}
        onOpenPoModal={() => setIsPoModalOpen(true)}
        onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
        onOpenMenuModal={() => setIsMenuModalOpen(true)}
        onOpenSalesModal={() => setIsSalesModalOpen(true)}
        onOpenSupplierModal={() => setIsSupplierModalOpen(true)}
        onOpenMovementModal={() => handleOpenMovementModal()}
        onToggleCopilot={() => setIsCopilotOpen(!isCopilotOpen)}
        isCopilotOpen={isCopilotOpen}
        onRunForecast={handleRunForecast}
        isRecalculating={isRecalculating}
        hasApiKey={hasApiKey}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        health={dbHealth}
        onRefreshHealth={loadDatabaseData}
        onResetData={handleResetDatabase}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6">
        
        {/* Top Shift Status & Quick Action Bar */}
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl neu-card neu-card-hover">
          <div className="flex items-center space-x-3.5">
            <div className="p-2.5 rounded-xl neu-well flex items-center justify-center text-emerald-400 border border-emerald-500/20">
              <Zap className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-white tracking-tight">
                  Shift Forecaster: <span className="text-slate-200 font-semibold">{predictionDay}, {predictionDate}</span>
                </h1>
                <span className="text-[10px] font-mono uppercase tracking-wider font-semibold px-2 py-0.5 rounded-md neu-well text-emerald-400 border border-emerald-500/20">
                  {restaurant.name}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-semibold">
                  {ingredients.length} items in PostgreSQL
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                User-Input-First Paradigm: Enter ingredients, recipes, and sales. The AI retrieves and calculates demand directly from PostgreSQL.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2.5 flex-wrap">
            <button
              onClick={handleOpenAddIngredient}
              className="neu-btn-primary text-xs font-semibold px-3.5 py-2 rounded-xl text-white flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Package className="w-3.5 h-3.5" />
              <span>Add Ingredient</span>
            </button>
            <button
              onClick={() => setIsMenuModalOpen(true)}
              className="neu-btn text-xs font-medium px-3.5 py-2 rounded-xl text-amber-300 hover:text-amber-200 flex items-center gap-1.5 cursor-pointer"
            >
              <Utensils className="w-3.5 h-3.5 text-amber-400" />
              <span>Menu & Recipes</span>
            </button>
            <button
              onClick={() => setIsSalesModalOpen(true)}
              className="neu-btn text-xs font-medium px-3.5 py-2 rounded-xl text-emerald-300 hover:text-emerald-200 flex items-center gap-1.5 cursor-pointer"
            >
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              <span>Sales History</span>
            </button>
            <button
              onClick={() => setIsCopilotOpen(true)}
              className="neu-btn text-xs font-medium px-3.5 py-2 rounded-xl text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5 text-emerald-400" />
              <span>AI Strategist</span>
            </button>
          </div>
        </div>

        {/* Data Validation & AI Anomaly Detection Banner */}
        <DataValidationBanner
          healthReport={healthReport}
          onFixAnomaly={handleFixAnomaly}
        />

        {/* Executive KPI Ticker Cards */}
        <KpiMetrics
          optimizationResult={optimizationResult}
          orderingConstraints={currentPayload.ordering_constraints}
        />

        {/* Dynamic What-If Simulation Sandbox */}
        <ForecastSimulator
          weather={weather}
          onChangeWeather={setWeather}
          staffing={staffing}
          onChangeStaffing={setStaffing}
          promotions={promotions}
          onChangePromotions={setPromotions}
          events={events}
          onChangeEvents={setEvents}
          constraints={constraints}
          onChangeConstraints={setConstraints}
          onResetToDefaults={() => {
            setWeather({ condition: 'Sunny', temperature_f: 74, chance_of_rain: 10 });
            setStaffing({ scheduled_staff: 8, typical_staff: 8, impact: 'full' });
            setPromotions([]);
            setEvents([]);
            showNotification('Reset situational sandbox to neutral state.');
          }}
        />

        {/* Demand Curves & Historical Variance Analytics */}
        <DemandChart
          historicalData={historicalData}
          optimizationResult={optimizationResult}
          inventorySnapshot={inventorySnapshot}
          theme={theme}
          onOpenSalesModal={() => setIsSalesModalOpen(true)}
          onOpenAddModal={handleOpenAddIngredient}
        />

        {/* Multi-Item Supply & Inventory Matrix */}
        <InventoryTable
          optimizationResult={optimizationResult}
          inventorySnapshot={inventorySnapshot}
          predictionDate={predictionDate}
          anomalies={healthReport.anomalies}
          onPlaceSingleOrder={handlePlaceSingleOrder}
          onUpdateStock={handleUpdateStock}
          onOpenAddModal={handleOpenAddIngredient}
          onOpenEditModal={handleOpenEditIngredient}
          onDeleteItem={handleDeleteIngredient}
          onOpenMovementModal={handleOpenMovementModal}
        />

      </main>

      {/* Footer */}
      <footer className="w-full border-t border-white/[0.04] bg-[#0A0E16] py-6 mt-12 text-xs text-slate-500">
        <div className="max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-300">NostraRant</span>
            <span>—</span>
            <span>User-Input-First PostgreSQL-Backed Demand Forecaster</span>
          </div>
          <div className="flex items-center space-x-3 text-slate-400 text-[11px]">
            <span>PostgreSQL Source of Truth</span>
            <span>•</span>
            <span>Audit Trail Integrity</span>
            <span>•</span>
            <span>Zero Food Waste Mission</span>
          </div>
        </div>
      </footer>

      {/* Modals & Management Drawers */}
      <ItemEditorModal
        isOpen={isItemEditorOpen}
        onClose={() => setIsItemEditorOpen(false)}
        itemToEdit={editingItem}
        existingItems={inventorySnapshot}
        onSave={handleSaveIngredient}
        onDelete={handleDeleteIngredient}
      />

      <MenuRecipeModal
        isOpen={isMenuModalOpen}
        onClose={() => setIsMenuModalOpen(false)}
        menuItems={menuItems}
        ingredients={ingredients}
        onSaveMenuItem={handleSaveMenuItem}
        onDeleteMenuItem={handleDeleteMenuItem}
      />

      <SalesHistoryModal
        isOpen={isSalesModalOpen}
        onClose={() => setIsSalesModalOpen(false)}
        sales={salesRecords}
        menuItems={menuItems}
        onRecordSale={handleRecordSale}
        onBulkImportSales={handleBulkImportSales}
        onDeleteSale={handleDeleteSale}
      />

      <InventoryMovementModal
        isOpen={isMovementModalOpen}
        onClose={() => setIsMovementModalOpen(false)}
        ingredients={ingredients}
        movements={movements}
        selectedIngredientId={selectedMovementIngId}
        onRecordMovement={handleRecordMovement}
      />

      <SupplierModal
        isOpen={isSupplierModalOpen}
        onClose={() => setIsSupplierModalOpen(false)}
        suppliers={suppliers}
        onSaveSupplier={handleSaveSupplier}
        onDeleteSupplier={handleDeleteSupplier}
      />

      <JsonPayloadModal
        isOpen={isJsonModalOpen}
        onClose={() => setIsJsonModalOpen(false)}
        currentPayload={currentPayload}
        analysisResults={optimizationResult.items}
        onApplyCustomPayload={() => {}}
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
        anomalies={healthReport.anomalies}
        onOpenJsonModal={() => setIsJsonModalOpen(true)}
      />

    </div>
  );
}

export default App;
