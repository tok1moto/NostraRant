import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  TrendingUp,
  DollarSign,
  Calendar,
  Upload,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { DbSalesRecord, DbMenuItem } from '../types/database';

interface SalesHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  sales: DbSalesRecord[];
  menuItems: DbMenuItem[];
  onRecordSale: (sale: Partial<DbSalesRecord>) => Promise<void>;
  onBulkImportSales: (records: Partial<DbSalesRecord>[]) => Promise<void>;
  onDeleteSale: (id: string) => Promise<void>;
}

export const SalesHistoryModal: React.FC<SalesHistoryModalProps> = ({
  isOpen,
  onClose,
  sales,
  menuItems,
  onRecordSale,
  onBulkImportSales,
  onDeleteSale,
}) => {
  const [activeTab, setActiveTab] = useState<'list' | 'single' | 'bulk'>('list');

  // Single sale form
  const [menuItemId, setMenuItemId] = useState<string>('');
  const [salesDate, setSalesDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [quantitySold, setQuantitySold] = useState<string>('25');
  const [revenue, setRevenue] = useState<string>('');
  const [salesChannel, setSalesChannel] = useState<string>('DINE_IN');

  // Bulk import
  const [bulkJson, setBulkJson] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleMenuItemChange = (id: string) => {
    setMenuItemId(id);
    const item = menuItems.find((m) => m.id === id);
    if (item && quantitySold) {
      setRevenue((Number(quantitySold) * Number(item.price)).toFixed(2));
    }
  };

  const handleQtyChange = (qtyStr: string) => {
    setQuantitySold(qtyStr);
    const item = menuItems.find((m) => m.id === menuItemId);
    if (item && qtyStr) {
      setRevenue((Number(qtyStr) * Number(item.price)).toFixed(2));
    }
  };

  const handleRecordSingleSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!menuItemId) {
      setError('Please select a menu item.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onRecordSale({
        menu_item_id: menuItemId,
        sales_date: salesDate,
        quantity_sold: Number(quantitySold),
        revenue: Number(revenue) || 0,
        sales_channel: salesChannel,
        location: 'Main Dining Room',
      });
      setActiveTab('list');
    } catch (err: any) {
      setError(err.message || 'Failed to record sale');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const parsed = JSON.parse(bulkJson);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        throw new Error('JSON must be an array of sales objects: [{ menu_item_id, sales_date, quantity_sold, revenue }]');
      }
      await onBulkImportSales(parsed);
      setActiveTab('list');
      setBulkJson('');
    } catch (err: any) {
      setError(err.message || 'Failed to parse JSON for bulk import');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-3xl neu-card rounded-3xl p-6 border border-white/[0.08] shadow-2xl animate-scaleUp my-auto max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/[0.06] shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-2xl neu-well text-emerald-400 border border-emerald-500/20">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">Sales & Consumption Truth</h3>
                <span className="text-[9px] font-mono font-semibold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  PostgreSQL Data
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Historical sales records stored in PostgreSQL are multiplied by recipe proportions to predict ingredient demand.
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
            onClick={() => setActiveTab('list')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              activeTab === 'list' ? 'neu-btn-active text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Sales History ({sales.length})
          </button>
          <button
            onClick={() => setActiveTab('single')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              activeTab === 'single' ? 'neu-btn-active text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            + Record Single Sale
          </button>
          <button
            onClick={() => setActiveTab('bulk')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
              activeTab === 'bulk' ? 'neu-btn-active text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Bulk JSON Import
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 shrink-0">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Tab 1: Sales History List */}
        {activeTab === 'list' && (
          <div className="overflow-y-auto flex-1 pr-1">
            {sales.length === 0 ? (
              <div className="text-center py-10 text-slate-500 neu-well rounded-2xl p-6 font-mono text-xs">
                <p className="text-sm font-semibold text-slate-300 mb-1">No sales records in PostgreSQL yet.</p>
                <p className="text-slate-400 text-xs mb-4">Add your daily sales to train recipe-based ingredient demand curves.</p>
                <button
                  onClick={() => setActiveTab('single')}
                  className="neu-btn-primary text-xs px-4 py-2 rounded-xl text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Record First Sale
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl neu-well-sm border border-white/[0.04]">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-[#DFE7F3] dark:bg-[#0D121B] uppercase font-mono font-semibold text-[10px] text-slate-600 dark:text-slate-400 tracking-wider border-b border-black/10 dark:border-white/[0.05]">
                    <tr>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Menu Item</th>
                      <th className="py-2.5 px-3">Quantity Sold</th>
                      <th className="py-2.5 px-3">Revenue</th>
                      <th className="py-2.5 px-3">Channel</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 dark:divide-white/[0.04]">
                    {sales.map((sale) => (
                      <tr key={sale.id} className="neu-table-row">
                        <td className="py-2.5 px-3 font-mono text-slate-200">
                          {sale.sales_date ? sale.sales_date.split('T')[0] : 'N/A'}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-white">
                          {sale.menu_item_name || sale.menu_item_id}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-cyan-400 tabular-nums">
                          {sale.quantity_sold} orders
                        </td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-emerald-400 tabular-nums">
                          ${Number(sale.revenue).toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-[10px] uppercase font-mono text-slate-400">
                          {sale.sales_channel}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={async () => {
                              if (confirm('Delete this sales record?')) {
                                await onDeleteSale(sale.id);
                              }
                            }}
                            className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Record Single Sale Form */}
        {activeTab === 'single' && (
          <form onSubmit={handleRecordSingleSale} className="space-y-4 flex-1 overflow-y-auto">
            {menuItems.length === 0 ? (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
                ⚠️ Please add at least one Menu Item before recording sales.
              </div>
            ) : null}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono text-slate-300 mb-1">
                  Menu Item Sold <span className="text-rose-400">*</span>
                </label>
                <select
                  value={menuItemId}
                  onChange={(e) => handleMenuItemChange(e.target.value)}
                  className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white cursor-pointer"
                  required
                >
                  <option value="">-- Select Menu Item --</option>
                  {menuItems.map((m) => (
                    <option key={m.id} value={m.id} className="bg-[#0C101A] text-white">
                      {m.name} (${Number(m.price).toFixed(2)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-300 mb-1">
                  Sales Date <span className="text-rose-400">*</span>
                </label>
                <input
                  type="date"
                  value={salesDate}
                  onChange={(e) => setSalesDate(e.target.value)}
                  className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-mono text-slate-300 mb-1">
                  Quantity Sold <span className="text-rose-400">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  value={quantitySold}
                  onChange={(e) => handleQtyChange(e.target.value)}
                  className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-300 mb-1">
                  Total Gross Revenue ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={revenue}
                  onChange={(e) => setRevenue(e.target.value)}
                  className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white font-mono"
                  placeholder="Auto-calculated"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-300 mb-1">Channel</label>
                <select
                  value={salesChannel}
                  onChange={(e) => setSalesChannel(e.target.value)}
                  className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white cursor-pointer"
                >
                  <option value="DINE_IN">Dine-In</option>
                  <option value="DELIVERY">Delivery App</option>
                  <option value="TAKEOUT">Takeout</option>
                  <option value="CATERING">Catering Event</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-4 border-t border-white/[0.06]">
              <button
                type="button"
                onClick={() => setActiveTab('list')}
                className="neu-btn px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || menuItems.length === 0}
                className="neu-btn-primary px-5 py-2 rounded-xl text-xs font-bold text-white cursor-pointer shadow-md disabled:opacity-40"
              >
                {isSubmitting ? 'Saving...' : 'Record to PostgreSQL'}
              </button>
            </div>
          </form>
        )}

        {/* Tab 3: Bulk Import JSON */}
        {activeTab === 'bulk' && (
          <form onSubmit={handleBulkImport} className="space-y-4 flex-1 overflow-y-auto">
            <div>
              <label className="block text-[11px] font-mono text-slate-300 mb-1">
                Paste JSON Array of Sales Records
              </label>
              <textarea
                rows={8}
                value={bulkJson}
                onChange={(e) => setBulkJson(e.target.value)}
                placeholder={`[\n  {\n    "menu_item_id": "MENU_ADVICE_01",\n    "sales_date": "2026-08-27",\n    "quantity_sold": 45,\n    "revenue": 540.00\n  }\n]`}
                className="w-full neu-input rounded-xl p-3 text-xs text-white font-mono"
                required
              />
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-white/[0.06]">
              <button
                type="button"
                onClick={() => setActiveTab('list')}
                className="neu-btn px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !bulkJson.trim()}
                className="neu-btn-primary px-5 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer shadow-md disabled:opacity-40"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isSubmitting ? 'Importing...' : 'Bulk Import to PostgreSQL'}</span>
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
