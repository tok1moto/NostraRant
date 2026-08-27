import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  Trash2,
  Sliders,
  History,
  ShieldCheck,
  AlertCircle,
  Package,
} from 'lucide-react';
import { DbInventoryMovement, DbIngredient, InventoryMovementType } from '../types/database';

interface InventoryMovementModalProps {
  isOpen: boolean;
  onClose: () => void;
  ingredients: DbIngredient[];
  movements: DbInventoryMovement[];
  selectedIngredientId?: string;
  onRecordMovement: (params: {
    ingredient_id: string;
    movement_type: InventoryMovementType;
    quantity: number;
    notes?: string;
  }) => Promise<void>;
}

export const InventoryMovementModal: React.FC<InventoryMovementModalProps> = ({
  isOpen,
  onClose,
  ingredients,
  movements,
  selectedIngredientId,
  onRecordMovement,
}) => {
  const [activeTab, setActiveTab] = useState<'record' | 'history'>('record');
  const [ingredientId, setIngredientId] = useState<string>('');
  const [movementType, setMovementType] = useState<InventoryMovementType>('RECEIVED');
  const [quantity, setQuantity] = useState<string>('10');
  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (selectedIngredientId) {
      setIngredientId(selectedIngredientId);
    } else if (ingredients.length > 0 && !ingredientId) {
      setIngredientId(ingredients[0].id);
    }
  }, [selectedIngredientId, ingredients]);

  if (!isOpen) return null;

  const currentIngredient = ingredients.find((i) => i.id === ingredientId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingredientId) {
      setError('Please select an ingredient.');
      return;
    }
    const qty = Number(quantity);
    if (isNaN(qty) || qty <= 0) {
      setError('Quantity must be greater than 0.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onRecordMovement({
        ingredient_id: ingredientId,
        movement_type: movementType,
        quantity: qty,
        notes: notes.trim() || undefined,
      });
      setNotes('');
      setActiveTab('history');
    } catch (err: any) {
      setError(err.message || 'Failed to record movement');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredMovements = selectedIngredientId
    ? movements.filter((m) => m.ingredient_id === selectedIngredientId)
    : movements;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-3xl neu-card rounded-3xl p-6 border border-white/[0.08] shadow-2xl animate-scaleUp my-auto max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/[0.06] shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-2xl neu-well text-cyan-400 border border-cyan-500/20">
              <History className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">Stock Movements & Audit Trail</h3>
                <span className="text-[9px] font-mono font-semibold px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  Immutable Audit
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Every stock addition, kitchen deduction, spoilage discard, or audit adjustment is logged in PostgreSQL.
              </p>
            </div>
          </div>

          <button onClick={onClose} className="p-1.5 rounded-xl neu-btn text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center space-x-2 neu-well p-1 rounded-xl mb-4 self-start text-xs shrink-0">
          <button
            onClick={() => setActiveTab('record')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              activeTab === 'record' ? 'neu-btn-active text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            + Record Movement
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              activeTab === 'history' ? 'neu-btn-active text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Audit Log ({filteredMovements.length})
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 shrink-0">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Tab 1: Record Movement Form */}
        {activeTab === 'record' && (
          <form onSubmit={handleSubmit} className="space-y-4 flex-1 overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono text-slate-300 mb-1">
                  Ingredient <span className="text-rose-400">*</span>
                </label>
                <select
                  value={ingredientId}
                  onChange={(e) => setIngredientId(e.target.value)}
                  className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white cursor-pointer"
                  required
                >
                  {ingredients.map((ing) => (
                    <option key={ing.id} value={ing.id} className="bg-[#0C101A] text-white">
                      {ing.name} (Current: {ing.current_stock} {ing.unit})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-300 mb-1">
                  Movement Type <span className="text-rose-400">*</span>
                </label>
                <select
                  value={movementType}
                  onChange={(e) => setMovementType(e.target.value as InventoryMovementType)}
                  className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white cursor-pointer"
                  required
                >
                  <option value="RECEIVED">📥 Received Shipment / Delivery (+)</option>
                  <option value="CONSUMED">🍳 Kitchen Consumption / Prep (-)</option>
                  <option value="WASTE_SPOILED">🗑️ Spoilage / Damage / Waste (-)</option>
                  <option value="ADJUSTMENT">⚖️ Physical Count Audit (Set to Exact Qty)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono text-slate-300 mb-1">
                  {movementType === 'ADJUSTMENT' ? 'New Exact Stock Level' : 'Quantity to Move'}{' '}
                  <span className="text-slate-400 font-normal font-sans">
                    ({currentIngredient?.unit || 'units'})
                  </span>{' '}
                  <span className="text-rose-400">*</span>
                </label>
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-300 mb-1">
                  Notes / Reference (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Purveyor delivery invoice #4819"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            {/* Projected Stock Preview Box */}
            {currentIngredient && (
              <div className="p-3.5 rounded-2xl neu-well flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-400">Current Stock: </span>
                  <span className="font-bold text-white font-mono">
                    {currentIngredient.current_stock} {currentIngredient.unit}
                  </span>
                </div>
                <div className="text-slate-400 font-mono">→</div>
                <div>
                  <span className="text-slate-400">Projected Stock: </span>
                  <span className="font-bold text-emerald-400 font-mono">
                    {movementType === 'RECEIVED'
                      ? Number(currentIngredient.current_stock) + (Number(quantity) || 0)
                      : movementType === 'CONSUMED' || movementType === 'WASTE_SPOILED'
                      ? Math.max(0, Number(currentIngredient.current_stock) - (Number(quantity) || 0))
                      : Number(quantity) || 0}{' '}
                    {currentIngredient.unit}
                  </span>
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-2 pt-4 border-t border-white/[0.06]">
              <button
                type="button"
                onClick={onClose}
                className="neu-btn px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || ingredients.length === 0}
                className="neu-btn-primary px-5 py-2 rounded-xl text-xs font-bold text-white cursor-pointer shadow-md disabled:opacity-40"
              >
                {isSubmitting ? 'Recording...' : 'Commit to PostgreSQL'}
              </button>
            </div>
          </form>
        )}

        {/* Tab 2: Audit History Table */}
        {activeTab === 'history' && (
          <div className="overflow-y-auto flex-1 pr-1">
            {filteredMovements.length === 0 ? (
              <p className="text-xs text-slate-500 italic p-6 text-center neu-well rounded-2xl">
                No inventory movement records found in audit trail.
              </p>
            ) : (
              <div className="overflow-x-auto rounded-xl neu-well-sm border border-white/[0.04]">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-[#DFE7F3] dark:bg-[#0D121B] uppercase font-mono font-semibold text-[10px] text-slate-600 dark:text-slate-400 tracking-wider border-b border-black/10 dark:border-white/[0.05]">
                    <tr>
                      <th className="py-2.5 px-3">Time</th>
                      <th className="py-2.5 px-3">Ingredient</th>
                      <th className="py-2.5 px-3">Action</th>
                      <th className="py-2.5 px-3">Qty</th>
                      <th className="py-2.5 px-3">Prev → New</th>
                      <th className="py-2.5 px-3">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 dark:divide-white/[0.04]">
                    {filteredMovements.map((mov) => {
                      const isPositive = mov.movement_type === 'RECEIVED';
                      const isNegative = mov.movement_type === 'CONSUMED' || mov.movement_type === 'WASTE_SPOILED';

                      return (
                        <tr key={mov.id} className="neu-table-row">
                          <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400">
                            {new Date(mov.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })},{' '}
                            {new Date(mov.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-white">
                            {mov.ingredient_name || mov.ingredient_id}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-md ${
                                mov.movement_type === 'RECEIVED'
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : mov.movement_type === 'WASTE_SPOILED'
                                  ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                  : mov.movement_type === 'CONSUMED'
                                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                                  : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                              }`}
                            >
                              {mov.movement_type}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold tabular-nums">
                            <span className={isPositive ? 'text-emerald-400' : isNegative ? 'text-rose-400' : 'text-cyan-400'}>
                              {isPositive ? '+' : isNegative ? '-' : ''}
                              {mov.quantity}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-mono text-slate-400 tabular-nums">
                            {mov.previous_stock} → <span className="text-white font-bold">{mov.new_stock}</span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-400 truncate max-w-xs">{mov.notes || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
