import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  Save,
  Utensils,
  BookOpen,
  DollarSign,
  AlertCircle,
  Package,
} from 'lucide-react';
import { DbMenuItem, DbIngredient, DbRecipeIngredient } from '../types/database';

interface MenuRecipeModalProps {
  isOpen: boolean;
  onClose: () => void;
  menuItems: DbMenuItem[];
  ingredients: DbIngredient[];
  onSaveMenuItem: (menuItem: Partial<DbMenuItem>) => Promise<void>;
  onDeleteMenuItem: (id: string) => Promise<void>;
}

export const MenuRecipeModal: React.FC<MenuRecipeModalProps> = ({
  isOpen,
  onClose,
  menuItems,
  ingredients,
  onSaveMenuItem,
  onDeleteMenuItem,
}) => {
  const [selectedItem, setSelectedItem] = useState<DbMenuItem | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState<boolean>(false);

  // Form State
  const [name, setName] = useState<string>('');
  const [category, setCategory] = useState<string>('Mains');
  const [price, setPrice] = useState<string>('15.00');
  const [description, setDescription] = useState<string>('');
  const [recipeLines, setRecipeLines] = useState<Array<{ ingredient_id: string; quantity_required: string; unit: string }>>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    if (selectedItem) {
      setName(selectedItem.name);
      setCategory(selectedItem.category || 'Mains');
      setPrice(String(selectedItem.price));
      setDescription(selectedItem.description || '');
      setRecipeLines(
        (selectedItem.recipes || []).map((r) => ({
          ingredient_id: r.ingredient_id,
          quantity_required: String(r.quantity_required),
          unit: r.unit,
        }))
      );
      setIsCreatingNew(false);
      setError(null);
    } else if (isCreatingNew) {
      setName('');
      setCategory('Mains');
      setPrice('12.50');
      setDescription('');
      setRecipeLines(
        ingredients.length > 0
          ? [{ ingredient_id: ingredients[0].id, quantity_required: '0.25', unit: ingredients[0].unit }]
          : []
      );
      setError(null);
    } else if (menuItems.length > 0) {
      setSelectedItem(menuItems[0]);
    } else {
      setIsCreatingNew(true);
    }
  }, [selectedItem, isCreatingNew, menuItems, ingredients]);

  if (!isOpen) return null;

  // Calculate live recipe food cost
  const calculatedCost = recipeLines.reduce((sum, line) => {
    const ing = ingredients.find((i) => i.id === line.ingredient_id);
    const cost = Number(ing?.unit_cost || 0);
    const qty = Number(line.quantity_required) || 0;
    return sum + cost * qty;
  }, 0);

  const priceNum = Number(price) || 0;
  const marginPercent = priceNum > 0 ? ((priceNum - calculatedCost) / priceNum) * 100 : 0;

  const handleAddRecipeLine = () => {
    if (ingredients.length === 0) return;
    setRecipeLines((prev) => [
      ...prev,
      { ingredient_id: ingredients[0].id, quantity_required: '0.10', unit: ingredients[0].unit },
    ]);
  };

  const handleRemoveRecipeLine = (index: number) => {
    setRecipeLines((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUpdateRecipeLine = (index: number, field: string, value: string) => {
    setRecipeLines((prev) =>
      prev.map((line, idx) => {
        if (idx !== index) return line;
        if (field === 'ingredient_id') {
          const ing = ingredients.find((i) => i.id === value);
          return { ...line, ingredient_id: value, unit: ing?.unit || line.unit };
        }
        return { ...line, [field]: value };
      })
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Menu item name is required.');
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const payload: Partial<DbMenuItem> = {
        id: isCreatingNew ? undefined : selectedItem?.id,
        name: name.trim(),
        category,
        price: Number(price),
        description,
        is_active: true,
        recipes: recipeLines.map((line) => ({
          ingredient_id: line.ingredient_id,
          quantity_required: Number(line.quantity_required),
          unit: line.unit,
        })),
      };

      await onSaveMenuItem(payload);
      setIsCreatingNew(false);
    } catch (err: any) {
      setError(err.message || 'Failed to save menu item');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-4xl neu-card rounded-3xl p-6 border border-white/[0.08] shadow-2xl animate-scaleUp my-auto max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/[0.06] shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-2xl neu-well text-amber-400 border border-amber-500/20">
              <Utensils className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">Menu Items & Recipe Ingredients</h3>
                <span className="text-[9px] font-mono font-semibold px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  PostgreSQL Truth
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Link menu items to ingredients so the AI accurately calculates ingredient consumption from sales.
              </p>
            </div>
          </div>

          <button onClick={onClose} className="p-1.5 rounded-xl neu-btn text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Main Body (2 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 overflow-y-auto flex-1 pr-1">
          
          {/* Left: Menu Item Selector / List */}
          <div className="neu-well p-3 rounded-2xl flex flex-col justify-between max-h-96 md:max-h-full overflow-y-auto">
            <div>
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="text-[11px] font-mono font-bold uppercase text-slate-400">Menu Catalog ({menuItems.length})</span>
                <button
                  onClick={() => {
                    setSelectedItem(null);
                    setIsCreatingNew(true);
                  }}
                  className="neu-btn-primary text-[10px] font-bold px-2 py-1 rounded-lg text-white flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> New Item
                </button>
              </div>

              <div className="space-y-1.5">
                {menuItems.length === 0 ? (
                  <p className="text-xs text-slate-500 italic p-3 text-center">No menu items in database yet.</p>
                ) : (
                  menuItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setSelectedItem(item);
                        setIsCreatingNew(false);
                      }}
                      className={`w-full text-left p-2.5 rounded-xl text-xs transition-all cursor-pointer flex items-center justify-between border ${
                        selectedItem?.id === item.id && !isCreatingNew
                          ? 'neu-btn-active border-amber-500/40 text-white font-bold'
                          : 'neu-btn border-transparent text-slate-300 hover:text-white'
                      }`}
                    >
                      <div className="truncate mr-2">
                        <div className="truncate">{item.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {item.recipes?.length || 0} ingredients • ${(Number(item.price)).toFixed(2)}
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-emerald-400 shrink-0">
                        {item.margin_percent !== undefined ? `${item.margin_percent}%` : ''}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right: Menu Item & Recipe Editor Form */}
          <form onSubmit={handleSubmit} className="md:col-span-2 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              
              {error && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Basic Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-mono text-slate-300 mb-1">
                    Dish / Menu Item Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Chicken Adobo Dinner"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-300 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white cursor-pointer"
                  >
                    <option value="Mains">Mains</option>
                    <option value="Appetizers">Appetizers</option>
                    <option value="Sides">Sides</option>
                    <option value="Desserts">Desserts</option>
                    <option value="Beverages">Beverages</option>
                  </select>
                </div>
              </div>

              {/* Price & Food Cost Calculation */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-slate-300 mb-1">
                    Menu Price ($) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">Calculated Cost</label>
                  <div className="w-full px-3 py-2 rounded-xl neu-well-sm border border-white/[0.05] text-xs font-mono font-bold text-slate-300">
                    ${calculatedCost.toFixed(2)}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">Gross Margin</label>
                  <div
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-mono font-bold flex items-center justify-between ${
                      marginPercent < 40 ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    }`}
                  >
                    <span>{marginPercent.toFixed(1)}%</span>
                    <span className="text-[10px] font-normal text-slate-400">{marginPercent > 65 ? 'High' : 'Moderate'}</span>
                  </div>
                </div>
              </div>

              {/* Recipe Ingredients Builder */}
              <div className="neu-well p-3.5 rounded-2xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold uppercase text-amber-400 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" /> Recipe Ingredients ({recipeLines.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleAddRecipeLine}
                    disabled={ingredients.length === 0}
                    className="text-[10px] text-amber-400 hover:text-amber-300 flex items-center gap-1 font-mono font-bold cursor-pointer disabled:opacity-40"
                  >
                    <Plus className="w-3 h-3" /> Add Ingredient
                  </button>
                </div>

                {ingredients.length === 0 ? (
                  <p className="text-xs text-rose-400 font-mono py-2">
                    ⚠️ No ingredients stored in database yet. Please add ingredients first.
                  </p>
                ) : recipeLines.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-2">
                    No ingredients linked to this recipe. Click "+ Add Ingredient" above.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {recipeLines.map((line, idx) => (
                      <div key={idx} className="flex items-center gap-2 p-2 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                        <select
                          value={line.ingredient_id}
                          onChange={(e) => handleUpdateRecipeLine(idx, 'ingredient_id', e.target.value)}
                          className="flex-1 neu-input rounded-lg px-2 py-1 text-xs text-white"
                        >
                          {ingredients.map((ing) => (
                            <option key={ing.id} value={ing.id} className="bg-[#0C101A] text-white">
                              {ing.name} (${Number(ing.unit_cost).toFixed(2)}/{ing.unit})
                            </option>
                          ))}
                        </select>

                        <input
                          type="number"
                          step="any"
                          min="0.001"
                          placeholder="Qty"
                          value={line.quantity_required}
                          onChange={(e) => handleUpdateRecipeLine(idx, 'quantity_required', e.target.value)}
                          className="w-20 neu-input rounded-lg px-2 py-1 text-xs text-white font-mono"
                          required
                        />

                        <span className="text-xs text-slate-400 font-mono w-10 shrink-0">{line.unit}</span>

                        <button
                          type="button"
                          onClick={() => handleRemoveRecipeLine(idx)}
                          className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
              {!isCreatingNew && selectedItem && (
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm(`Delete menu item "${selectedItem.name}" and its recipes?`)) {
                      await onDeleteMenuItem(selectedItem.id);
                      setSelectedItem(null);
                    }
                  }}
                  className="neu-btn px-3 py-2 rounded-xl text-xs font-medium text-rose-400 hover:text-rose-300 flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              )}
              {isCreatingNew && <div />}

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="neu-btn px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="neu-btn-primary px-5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer shadow-md disabled:opacity-40"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSaving ? 'Saving...' : 'Save to PostgreSQL'}</span>
                </button>
              </div>
            </div>

          </form>

        </div>

      </div>
    </div>
  );
};
