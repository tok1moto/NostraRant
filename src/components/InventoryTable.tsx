import React, { useState } from 'react';
import {
  Package,
  AlertCircle,
  TrendingUp,
  DollarSign,
  ChevronDown,
  ChevronUp,
  Sparkles,
  CheckCircle2,
  Calendar,
  Layers,
  Search,
  Plus,
  Edit2,
  Trash2,
  AlertTriangle,
  User,
  Cpu,
  History,
} from 'lucide-react';
import {
  DayOfWeek,
  FullSupplyChainOptimizationResult,
  InventoryItem,
  ItemAnalysisResult,
  DataAnomaly,
} from '../types/supplyChain';
import { EmptyState } from './EmptyState';

interface InventoryTableProps {
  optimizationResult: FullSupplyChainOptimizationResult;
  inventorySnapshot: InventoryItem[];
  predictionDate: string;
  anomalies?: DataAnomaly[];
  onPlaceSingleOrder: (item: ItemAnalysisResult) => void;
  onUpdateStock: (itemId: string, newStock: number) => void;
  onOpenAddModal: () => void;
  onOpenEditModal: (item: InventoryItem) => void;
  onDeleteItem: (itemId: string) => void;
  onOpenMovementModal?: (ingredientId?: string) => void;
}

export const InventoryTable: React.FC<InventoryTableProps> = ({
  optimizationResult,
  inventorySnapshot,
  predictionDate,
  anomalies = [],
  onPlaceSingleOrder,
  onUpdateStock,
  onOpenAddModal,
  onOpenEditModal,
  onDeleteItem,
  onOpenMovementModal,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [editStockValue, setEditStockValue] = useState<string>('');
  const [inlineError, setInlineError] = useState<string | null>(null);

  const { items } = optimizationResult;

  // Filter items
  const filteredItems = items.filter((item) => {
    const rawItem = inventorySnapshot.find((i) => i.item_id === item.item_id);
    const matchesCategory =
      selectedCategory === 'all' || (rawItem && rawItem.category === selectedCategory);
    const matchesSearch =
      item.item_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.item_id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getDaysUntilExpiry = (spoilageDateStr: string) => {
    const pDate = new Date(predictionDate);
    const sDate = new Date(spoilageDateStr);
    return Math.ceil((sDate.getTime() - pDate.getTime()) / (1000 * 60 * 60 * 24));
  };

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case 'CRITICAL':
        return 'neu-well-sm text-rose-700 dark:text-rose-400 border-rose-500/40 font-bold';
      case 'HIGH':
        return 'neu-well-sm text-amber-700 dark:text-amber-400 border-amber-500/40 font-bold';
      case 'MEDIUM':
        return 'neu-well-sm text-cyan-700 dark:text-cyan-400 border-cyan-500/40 font-bold';
      default:
        return 'neu-well-sm text-emerald-700 dark:text-emerald-400 border-emerald-500/30 font-bold';
    }
  };

  const handleSaveInlineStock = (itemId: string) => {
    const parsed = Number(editStockValue);
    if (isNaN(parsed) || parsed < 0) {
      setInlineError('Stock must be >= 0');
      return;
    }
    onUpdateStock(itemId, parsed);
    setEditingStockId(null);
    setInlineError(null);
  };

  return (
    <div className="neu-card rounded-2xl p-5 mb-6">
      
      {/* Controls & Title Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 tracking-tight">
              <Package className="w-4 h-4 text-emerald-400" />
              Verified Inventory & AI Replenishment Matrix
            </h3>
            <span className="text-[9px] font-mono px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-semibold">
              User-Input-First
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage your verified stock baselines, unit costs, and expiration dates. AI computes dynamic order recommendations based on your ground-truth data.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search ingredient..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="neu-input text-xs pl-8 pr-3 py-1.5 rounded-xl w-36 sm:w-48"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex items-center neu-well p-1 rounded-xl text-xs overflow-x-auto">
            {['all', 'protein', 'produce', 'dairy', 'bakery', 'dry_goods'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-lg capitalize transition-all cursor-pointer text-xs shrink-0 ${
                  selectedCategory === cat
                    ? 'neu-btn-active font-semibold shadow-inner'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {cat === 'all' ? 'All' : cat.replace('_', ' ')}
              </button>
            ))}
          </div>

          {/* + Add New Ingredient Button */}
          <button
            onClick={onOpenAddModal}
            className="neu-btn-primary px-3.5 py-1.5 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer shrink-0 shadow-md"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Ingredient</span>
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto rounded-xl neu-well-sm border border-white/[0.04]">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-[#DFE7F3] dark:bg-[#0D121B] uppercase font-mono font-semibold text-[10px] text-slate-600 dark:text-slate-400 tracking-wider border-b border-black/10 dark:border-white/[0.05]">
            <tr>
              <th className="py-3 px-3">
                <div className="flex items-center gap-1">
                  <span>Ingredient</span>
                  <span className="text-[8px] text-cyan-400 normal-case">[User]</span>
                </div>
              </th>
              <th className="py-3 px-3">
                <div className="flex items-center gap-1">
                  <span>On-Hand Stock</span>
                  <span className="text-[8px] text-cyan-400 normal-case">[User]</span>
                </div>
              </th>
              <th className="py-3 px-3">
                <div className="flex items-center gap-1">
                  <span>Shelf Expiry</span>
                  <span className="text-[8px] text-cyan-400 normal-case">[User]</span>
                </div>
              </th>
              <th className="py-3 px-3">
                <div className="flex items-center gap-1">
                  <span>Forecast Demand</span>
                  <span className="text-[8px] text-emerald-400 normal-case">[AI]</span>
                </div>
              </th>
              <th className="py-3 px-3">
                <div className="flex items-center gap-1">
                  <span>Shortfall / Balance</span>
                  <span className="text-[8px] text-purple-400 normal-case">[Math]</span>
                </div>
              </th>
              <th className="py-3 px-3">
                <div className="flex items-center gap-1">
                  <span>Suggested Order</span>
                  <span className="text-[8px] text-emerald-400 normal-case">[AI]</span>
                </div>
              </th>
              <th className="py-3 px-3 text-center">
                <div className="flex items-center justify-center gap-1">
                  <span>Urgency</span>
                  <span className="text-[8px] text-emerald-400 normal-case">[AI]</span>
                </div>
              </th>
              <th className="py-3 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5 dark:divide-white/[0.04]">
            {inventorySnapshot.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 px-4 text-center">
                  <EmptyState
                    icon={<Package className="w-6 h-6 text-emerald-400" />}
                    title="No Ingredients Tracked in PostgreSQL"
                    description="Your database is clean. Add your restaurant ingredients and current stock levels to start tracking inventory, spoilage, and AI replenishment predictions."
                    actionLabel="+ Add First Ingredient"
                    onAction={onOpenAddModal}
                  />
                </td>
              </tr>
            ) : filteredItems.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500 font-mono text-xs">
                  No ingredients match the selected category or search query.
                </td>
              </tr>
            ) : (
              filteredItems.map((item) => {
                const rawItem = inventorySnapshot.find((i) => i.item_id === item.item_id);
                const daysLeft = rawItem ? getDaysUntilExpiry(rawItem.spoilage_date) : 3;
                const isExpanded = expandedItemId === item.item_id;
                const hasShortfall = item.inventory_analysis.shortfall > 0;
                const hasWaste = item.inventory_analysis.projected_waste_units > 0;
                const itemAnomalies = anomalies.filter((a) => a.target_id === item.item_id);
                const hasCriticalAnomaly = itemAnomalies.some((a) => a.severity === 'critical');
                const isOverridden = item.recommendation.is_user_overridden;

                return (
                  <React.Fragment key={item.item_id}>
                    <tr
                      className={`neu-table-row transition-colors ${
                        hasCriticalAnomaly
                          ? 'bg-rose-500/[0.06]'
                          : hasShortfall
                          ? 'bg-rose-500/[0.03]'
                          : ''
                      }`}
                    >
                      
                      {/* 1. Item Details */}
                      <td className="py-3 px-3">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => setExpandedItemId(isExpanded ? null : item.item_id)}
                            className="p-1 rounded-md neu-well-sm text-slate-400 hover:text-white cursor-pointer"
                            title="Expand AI reasoning"
                          >
                            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                          <div>
                            <div className="font-bold text-white text-xs flex items-center gap-1.5 flex-wrap">
                              {item.item_name}
                              <span className="text-[10px] font-medium text-slate-500 uppercase font-mono">
                                ({item.item_id})
                              </span>
                              {itemAnomalies.length > 0 && (
                                <span
                                  className={`text-[9px] font-mono px-1.5 py-0.2 rounded border font-semibold flex items-center gap-0.5 ${
                                    hasCriticalAnomaly
                                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                                      : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                                  }`}
                                  title={itemAnomalies.map((a) => a.message).join('\n')}
                                >
                                  <AlertTriangle className="w-2.5 h-2.5" />
                                  {itemAnomalies[0].code.replace('_', ' ')}
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400 flex items-center gap-2 mt-0.5 font-mono">
                              <span className="capitalize px-1.5 py-0.2 rounded neu-well-sm text-slate-300">
                                {rawItem?.category || 'General'}
                              </span>
                              <span>Cost: ${rawItem?.unit_cost.toFixed(2)}</span>
                              <span>•</span>
                              <span>Menu: ${rawItem?.selling_price.toFixed(2)}</span>
                              {isOverridden && (
                                <span className="text-cyan-400 font-semibold">[Manual Override]</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* 2. Current Stock */}
                      <td className="py-3 px-3 font-medium">
                        {editingStockId === item.item_id ? (
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center space-x-1">
                              <input
                                type="number"
                                min="0"
                                value={editStockValue}
                                onChange={(e) => {
                                  setEditStockValue(e.target.value);
                                  setInlineError(null);
                                }}
                                className={`w-16 neu-input rounded-lg px-2 py-0.5 text-xs font-mono ${
                                  inlineError ? 'border-rose-500' : ''
                                }`}
                                autoFocus
                              />
                              <button
                                onClick={() => handleSaveInlineStock(item.item_id)}
                                className="text-emerald-400 hover:text-emerald-300 text-xs px-1 font-semibold cursor-pointer"
                              >
                                Save
                              </button>
                            </div>
                            {inlineError && (
                              <span className="text-[9px] text-rose-400 font-mono">{inlineError}</span>
                            )}
                          </div>
                        ) : (
                          <div
                            onClick={() => {
                              setEditingStockId(item.item_id);
                              setEditStockValue(item.inventory_analysis.current_stock.toString());
                              setInlineError(null);
                            }}
                            className="cursor-pointer group flex items-center gap-1.5"
                            title="Click to edit stock level directly"
                          >
                            <span className="text-xs font-bold text-white group-hover:text-emerald-400 tabular-nums font-mono">
                              {item.inventory_analysis.current_stock} {rawItem?.unit || 'units'}
                            </span>
                            <span className="text-[10px] text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                              ✎
                            </span>
                          </div>
                        )}
                      </td>

                      {/* 3. Expiry Countdown */}
                      <td className="py-3 px-3">
                        <div className="flex items-center space-x-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <div>
                            <div className="text-xs font-semibold text-slate-200 font-mono">{rawItem?.spoilage_date}</div>
                            <span
                              className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded inline-block border ${
                                daysLeft <= 0
                                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                                  : daysLeft <= 1
                                  ? 'neu-well-sm text-rose-700 dark:text-rose-400 border-rose-500/40'
                                  : daysLeft <= 2
                                  ? 'neu-well-sm text-amber-700 dark:text-amber-400 border-amber-500/40'
                                  : 'neu-well-sm text-slate-700 dark:text-slate-400 border-black/10 dark:border-white/[0.04]'
                              }`}
                            >
                              {daysLeft <= 0 ? 'Expired' : `${daysLeft}d buffer`}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* 4. Forecast Demand */}
                      <td className="py-3 px-3">
                        <div className="flex items-center space-x-1.5">
                          <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <div>
                            <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums font-mono">
                              {item.prediction.forecast_demand_units} {rawItem?.unit}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              Conf: {Math.round(item.prediction.forecast_confidence * 100)}%
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* 5. Shortfall / Waste */}
                      <td className="py-3 px-3">
                        {hasShortfall ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-bold neu-well-sm text-rose-700 dark:text-rose-400 border border-rose-500/40">
                            <AlertCircle className="w-3 h-3 mr-1" /> -{item.inventory_analysis.shortfall} {rawItem?.unit} Short
                          </span>
                        ) : hasWaste ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-bold neu-well-sm text-amber-700 dark:text-amber-400 border border-amber-500/40">
                            ⚠️ {item.inventory_analysis.projected_waste_units} {rawItem?.unit} Spoilage
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-medium neu-well-sm text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                            <CheckCircle2 className="w-3 h-3 mr-1" /> Balanced
                          </span>
                        )}
                      </td>

                      {/* 6. Suggested Order */}
                      <td className="py-3 px-3">
                        <div>
                          <div className="text-xs font-bold text-white tabular-nums font-mono flex items-center gap-1">
                            {item.recommendation.suggested_order_quantity > 0 ? (
                              <span>{item.recommendation.suggested_order_quantity} {rawItem?.unit}</span>
                            ) : (
                              <span className="text-slate-500 font-normal">0 (Hold)</span>
                            )}
                            {isOverridden && (
                              <span className="text-[9px] text-cyan-400 font-normal" title="User overridden">
                                (User)
                              </span>
                            )}
                          </div>
                          {item.recommendation.total_cost > 0 && (
                            <div className="text-[10px] text-slate-400 font-mono">
                              Est: ${item.recommendation.total_cost.toFixed(2)}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* 7. Urgency */}
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider border ${getUrgencyBadge(
                            item.recommendation.urgency
                          )}`}
                        >
                          {item.recommendation.urgency}
                        </span>
                      </td>

                      {/* 8. Actions (Edit / Delete / Place Order) */}
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          
                          {/* Record Stock Movement / Audit History Trigger */}
                          {onOpenMovementModal && (
                            <button
                              onClick={() => onOpenMovementModal(item.item_id)}
                              className="p-1.5 rounded-lg neu-well-sm text-cyan-400 hover:text-white transition-colors cursor-pointer"
                              title="Record stock movement or view audit log"
                            >
                              <History className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {/* Edit Modal Trigger */}
                          {rawItem && (
                            <button
                              onClick={() => onOpenEditModal(rawItem)}
                              className="p-1.5 rounded-lg neu-well-sm text-slate-400 hover:text-white transition-colors cursor-pointer"
                              title="Edit ingredient properties"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {/* Delete Item Trigger */}
                          <button
                            onClick={() => {
                              if (confirm(`Remove "${item.item_name}" from active inventory tracking?`)) {
                                onDeleteItem(item.item_id);
                              }
                            }}
                            className="p-1.5 rounded-lg neu-well-sm text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                            title="Delete ingredient"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Quick Order Action */}
                          {item.recommendation.suggested_order_quantity > 0 ? (
                            <button
                              onClick={() => onPlaceSingleOrder(item)}
                              className="px-2.5 py-1 rounded-xl neu-btn-primary text-xs font-semibold cursor-pointer"
                            >
                              Order
                            </button>
                          ) : null}

                        </div>
                      </td>

                    </tr>

                    {/* Expanded Detail Panel */}
                    {isExpanded && (
                      <tr className="neu-table-drawer">
                        <td colSpan={8} className="p-4 sm:p-5">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 neu-well p-4 rounded-xl">
                            
                            {/* Prediction & Confidence */}
                            <div>
                              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-400 mb-1.5 flex items-center gap-1">
                                <Sparkles className="w-3.5 h-3.5" /> AI Prediction Breakdown
                              </div>
                              <p className="text-xs text-slate-300 leading-relaxed mb-2">
                                {item.prediction.confidence_reasoning}
                              </p>
                              <div className="text-[11px] text-slate-400 font-mono">
                                <span className="font-semibold text-slate-200">Confidence Score:</span>{' '}
                                {(item.prediction.forecast_confidence * 100).toFixed(0)}%
                              </div>
                            </div>

                            {/* Order Reasoning & Financials */}
                            <div>
                              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-400 mb-1.5 flex items-center gap-1">
                                <DollarSign className="w-3.5 h-3.5" /> Replenishment & Financials
                              </div>
                              <p className="text-xs text-slate-300 leading-relaxed mb-2">
                                {item.recommendation.suggested_order_quantity_reasoning}
                              </p>
                              <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                                <span className="px-2 py-0.5 rounded-md neu-well-sm text-slate-300">
                                  Rev: ${item.recommendation.expected_revenue_impact.toFixed(2)}
                                </span>
                                <span className="px-2 py-0.5 rounded-md neu-well-sm text-emerald-400 font-semibold">
                                  ROI: +{item.recommendation.roi_percent}%
                                </span>
                              </div>
                            </div>

                            {/* Risk & Scenarios */}
                            <div>
                              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-purple-400 mb-1.5 flex items-center gap-1">
                                <Layers className="w-3.5 h-3.5" /> Scenarios & Manager Notes
                              </div>
                              <div className="space-y-1.5 text-[11px] text-slate-300 mb-2 font-mono">
                                <div>
                                  <span className="font-semibold text-amber-400">Promo Surge (+20%):</span>{' '}
                                  {item.risk_assessment.alternative_scenarios?.promo_surge_high?.demand_units || 'N/A'} units
                                </div>
                                <div>
                                  <span className="font-semibold text-slate-400">Staff Bottleneck (-15%):</span>{' '}
                                  {item.risk_assessment.alternative_scenarios?.staffing_bottleneck?.demand_units || 'N/A'} units
                                </div>
                              </div>
                              <div className="p-2.5 rounded-lg neu-well-sm text-[11px] text-slate-300 italic">
                                "{item.notes_for_manager}"
                              </div>
                            </div>

                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};
