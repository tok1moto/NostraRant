import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Save,
  Package,
  DollarSign,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Sparkles,
  User,
  Cpu,
  Trash2,
} from 'lucide-react';
import { InventoryItem, CategoryType, ValidationError } from '../types/supplyChain';
import { validateInventoryItem, VALID_CATEGORIES } from '../core/dataValidation';

interface ItemEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemToEdit?: InventoryItem | null;
  existingItems: InventoryItem[];
  onSave: (item: InventoryItem) => void;
  onDelete?: (itemId: string) => void;
}

export const ItemEditorModal: React.FC<ItemEditorModalProps> = ({
  isOpen,
  onClose,
  itemToEdit,
  existingItems,
  onSave,
  onDelete,
}) => {
  const isNew = !itemToEdit;

  // Form State
  const [itemId, setItemId] = useState<string>('');
  const [itemName, setItemName] = useState<string>('');
  const [category, setCategory] = useState<CategoryType>('protein');
  const [currentStock, setCurrentStock] = useState<string>('20');
  const [unit, setUnit] = useState<string>('lbs');
  const [unitCost, setUnitCost] = useState<string>('5.00');
  const [sellingPrice, setSellingPrice] = useState<string>('12.00');
  const [spoilageDate, setSpoilageDate] = useState<string>('');
  const [safetyPercent, setSafetyPercent] = useState<string>('20');
  const [manualOrderQty, setManualOrderQty] = useState<string>('');
  const [hasManualOverride, setHasManualOverride] = useState<boolean>(false);

  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [warnings, setWarnings] = useState<ValidationError[]>([]);

  // Initialize form when opened
  useEffect(() => {
    if (isOpen) {
      if (itemToEdit) {
        setItemId(itemToEdit.item_id);
        setItemName(itemToEdit.item_name);
        setCategory(itemToEdit.category);
        setCurrentStock(String(itemToEdit.current_stock));
        setUnit(itemToEdit.unit);
        setUnitCost(String(itemToEdit.unit_cost));
        setSellingPrice(String(itemToEdit.selling_price));
        setSpoilageDate(itemToEdit.spoilage_date);
        setSafetyPercent(String(Math.round((itemToEdit.min_safety_stock_percent || 0.2) * 100)));
        if (itemToEdit.user_override?.target_order_quantity !== undefined) {
          setHasManualOverride(true);
          setManualOrderQty(String(itemToEdit.user_override.target_order_quantity));
        } else {
          setHasManualOverride(false);
          setManualOrderQty('');
        }
      } else {
        // Defaults for new item
        const randomId = `ITEM_${Date.now().toString().slice(-4)}`;
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 5);
        const yyyy = tomorrow.getFullYear();
        const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const dd = String(tomorrow.getDate()).padStart(2, '0');

        setItemId(randomId);
        setItemName('');
        setCategory('produce');
        setCurrentStock('25');
        setUnit('lbs');
        setUnitCost('3.50');
        setSellingPrice('9.00');
        setSpoilageDate(`${yyyy}-${mm}-${dd}`);
        setSafetyPercent('20');
        setHasManualOverride(false);
        setManualOrderQty('');
      }
    }
  }, [isOpen, itemToEdit]);

  // Live validation on changes
  useEffect(() => {
    if (!isOpen) return;

    const draftItem: Partial<InventoryItem> = {
      item_id: itemId,
      item_name: itemName,
      category,
      current_stock: Number(currentStock),
      unit,
      unit_cost: Number(unitCost),
      selling_price: Number(sellingPrice),
      spoilage_date: spoilageDate,
      min_safety_stock_percent: Number(safetyPercent) / 100,
    };

    const validation = validateInventoryItem(draftItem, existingItems, isNew);
    setErrors(validation.errors);
    setWarnings(validation.warnings);
  }, [itemId, itemName, category, currentStock, unit, unitCost, sellingPrice, spoilageDate, safetyPercent, isNew, isOpen, existingItems]);

  if (!isOpen) return null;

  const costNum = Number(unitCost) || 0;
  const priceNum = Number(sellingPrice) || 0;
  const marginPercent = priceNum > 0 ? ((priceNum - costNum) / priceNum) * 100 : 0;

  const getFieldError = (fieldName: string) => {
    return errors.find((e) => e.field === fieldName)?.message;
  };

  const getFieldWarning = (fieldName: string) => {
    return warnings.find((w) => w.field === fieldName)?.message;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const draftItem: Partial<InventoryItem> = {
      item_id: itemId,
      item_name: itemName,
      category,
      current_stock: Number(currentStock),
      unit,
      unit_cost: Number(unitCost),
      selling_price: Number(sellingPrice),
      spoilage_date: spoilageDate,
      min_safety_stock_percent: Number(safetyPercent) / 100,
      user_override: hasManualOverride
        ? {
            target_order_quantity: Math.max(0, Number(manualOrderQty) || 0),
            safety_stock_percent: Number(safetyPercent) / 100,
          }
        : undefined,
      provenance: 'user',
    };

    const validation = validateInventoryItem(draftItem, existingItems, isNew);
    if (!validation.isValid || !validation.data) {
      setErrors(validation.errors);
      return;
    }

    onSave(validation.data);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-xl neu-card rounded-3xl p-6 border border-white/[0.08] shadow-2xl animate-scaleUp my-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/[0.06]">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-2xl neu-well text-emerald-400 border border-emerald-500/20">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  {isNew ? 'Add New Ground-Truth Ingredient' : `Edit Ingredient: ${itemToEdit?.item_name}`}
                </h3>
                <span className="text-[9px] font-mono font-semibold px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  [User Input]
                </span>
              </div>
              <p className="text-xs text-slate-400">
                You control the verified stock, costs, and shelf-life. AI will calculate demand based on this input.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl neu-btn text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Validation Errors Summary Banner */}
        {errors.length > 0 && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs space-y-1">
            <div className="font-semibold flex items-center gap-1.5 text-rose-400">
              <AlertTriangle className="w-3.5 h-3.5" /> Please correct the following errors:
            </div>
            <ul className="list-disc pl-5 space-y-0.5 text-[11px]">
              {errors.map((err, idx) => (
                <li key={idx}>{err.message}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Row 1: Name & ID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-mono text-slate-300 mb-1">
                Ingredient Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Atlantic Salmon"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className={`w-full neu-input rounded-xl px-3 py-2 text-xs text-white ${
                  getFieldError('item_name') ? 'border-rose-500/60 focus:border-rose-500' : ''
                }`}
                required
              />
              {getFieldError('item_name') && (
                <span className="text-[10px] text-rose-400 mt-1 block">{getFieldError('item_name')}</span>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-300 mb-1">
                SKU / Item ID <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. SALMON_01"
                value={itemId}
                onChange={(e) => setItemId(e.target.value.toUpperCase().replace(/\s+/g, '_'))}
                disabled={!isNew}
                className={`w-full neu-input rounded-xl px-3 py-2 text-xs text-white font-mono ${
                  !isNew ? 'opacity-60 cursor-not-allowed' : ''
                } ${getFieldError('item_id') ? 'border-rose-500/60' : ''}`}
                required
              />
              {getFieldError('item_id') && (
                <span className="text-[10px] text-rose-400 mt-1 block">{getFieldError('item_id')}</span>
              )}
            </div>
          </div>

          {/* Row 2: Category, Current Stock, Unit */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[11px] font-mono text-slate-300 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryType)}
                className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white capitalize cursor-pointer"
              >
                {VALID_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-[#0C101A] text-white">
                    {cat.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-300 mb-1">
                On-Hand Stock <span className="text-rose-400">*</span>
              </label>
              <input
                type="number"
                step="any"
                min="0"
                value={currentStock}
                onChange={(e) => setCurrentStock(e.target.value)}
                className={`w-full neu-input rounded-xl px-3 py-2 text-xs text-white font-mono ${
                  getFieldError('current_stock') ? 'border-rose-500/60' : ''
                }`}
                required
              />
              {getFieldError('current_stock') && (
                <span className="text-[10px] text-rose-400 mt-1 block">{getFieldError('current_stock')}</span>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-300 mb-1">Unit of Measure</label>
              <input
                type="text"
                placeholder="lbs, kg, cases"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white"
                required
              />
            </div>
          </div>

          {/* Row 3: Unit Cost, Selling Price & Live Margin */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[11px] font-mono text-slate-300 mb-1">
                Purveyor Cost ($) <span className="text-rose-400">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
                className={`w-full neu-input rounded-xl px-3 py-2 text-xs text-white font-mono ${
                  getFieldError('unit_cost') ? 'border-rose-500/60' : ''
                }`}
                required
              />
              {getFieldError('unit_cost') && (
                <span className="text-[10px] text-rose-400 mt-1 block">{getFieldError('unit_cost')}</span>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-300 mb-1">
                Selling Price ($) <span className="text-rose-400">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                className={`w-full neu-input rounded-xl px-3 py-2 text-xs text-white font-mono ${
                  getFieldWarning('selling_price') ? 'border-amber-500/60' : ''
                }`}
                required
              />
            </div>

            {/* Calculated Gross Margin */}
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                Gross Margin [Math]
              </label>
              <div
                className={`w-full px-3 py-2 rounded-xl border text-xs font-mono font-bold flex items-center justify-between ${
                  marginPercent < 0
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                    : marginPercent < 40
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                    : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                }`}
              >
                <span>{marginPercent.toFixed(1)}%</span>
                <span className="text-[10px] font-normal text-slate-400">
                  {marginPercent < 0 ? 'Negative!' : marginPercent > 60 ? 'Healthy' : 'Moderate'}
                </span>
              </div>
            </div>
          </div>

          {getFieldWarning('selling_price') && (
            <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>{getFieldWarning('selling_price')}</span>
            </div>
          )}

          {/* Row 4: Spoilage Date & Safety Stock Ratio */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-mono text-slate-300 mb-1">
                Spoilage / Expiry Date <span className="text-rose-400">*</span>
              </label>
              <input
                type="date"
                value={spoilageDate}
                onChange={(e) => setSpoilageDate(e.target.value)}
                className={`w-full neu-input rounded-xl px-3 py-2 text-xs text-white ${
                  getFieldError('spoilage_date') ? 'border-rose-500/60' : ''
                }`}
                required
              />
              {getFieldError('spoilage_date') && (
                <span className="text-[10px] text-rose-400 mt-1 block">{getFieldError('spoilage_date')}</span>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-300 mb-1">
                Safety Stock Buffer: <span className="text-emerald-400 font-bold">{safetyPercent}%</span>
              </label>
              <input
                type="range"
                min="0"
                max="50"
                step="5"
                value={safetyPercent}
                onChange={(e) => setSafetyPercent(e.target.value)}
                className="w-full accent-emerald-400 cursor-pointer mt-2"
              />
            </div>
          </div>

          {/* Row 5: Manual Target Order Override (Optional) */}
          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-white flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasManualOverride}
                  onChange={(e) => setHasManualOverride(e.target.checked)}
                  className="rounded accent-emerald-500"
                />
                <span>Enable Manual Manager Order Override</span>
              </label>
              <span className="text-[10px] font-mono text-slate-400">
                Overrides AI recommended order qty
              </span>
            </div>

            {hasManualOverride && (
              <div className="pt-2 animate-fadeIn">
                <label className="block text-[11px] font-mono text-slate-300 mb-1">
                  Fixed Order Quantity ({unit})
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 50"
                  value={manualOrderQty}
                  onChange={(e) => setManualOrderQty(e.target.value)}
                  className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-white/[0.06]">
            {!isNew && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Are you sure you want to delete ${itemToEdit?.item_name} from inventory?`)) {
                    onDelete(itemToEdit!.item_id);
                    onClose();
                  }
                }}
                className="neu-btn px-3 py-2 rounded-xl text-xs font-medium text-rose-400 hover:text-rose-300 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Item</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center space-x-2.5">
              <button
                type="button"
                onClick={onClose}
                className="neu-btn px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={errors.length > 0}
                className="neu-btn-primary px-5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isNew ? 'Create Ingredient' : 'Save Verified Changes'}</span>
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
