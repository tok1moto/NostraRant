import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Truck,
  Phone,
  Mail,
  Clock,
  Package,
  AlertCircle,
  Save,
} from 'lucide-react';
import { DbSupplier } from '../types/database';

interface SupplierModalProps {
  isOpen: boolean;
  onClose: () => void;
  suppliers: DbSupplier[];
  onSaveSupplier: (supplier: Partial<DbSupplier>) => Promise<void>;
  onDeleteSupplier: (id: string) => Promise<void>;
}

export const SupplierModal: React.FC<SupplierModalProps> = ({
  isOpen,
  onClose,
  suppliers,
  onSaveSupplier,
  onDeleteSupplier,
}) => {
  const [selectedSupplier, setSelectedSupplier] = useState<DbSupplier | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState<boolean>(false);

  const [name, setName] = useState<string>('');
  const [contactName, setContactName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [leadTimeHours, setLeadTimeHours] = useState<string>('24');
  const [minOrderQty, setMinOrderQty] = useState<string>('10');
  const [reliabilityScore, setReliabilityScore] = useState<string>('0.95');

  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  React.useEffect(() => {
    if (selectedSupplier) {
      setName(selectedSupplier.name);
      setContactName(selectedSupplier.contact_name || '');
      setEmail(selectedSupplier.email || '');
      setPhone(selectedSupplier.phone || '');
      setLeadTimeHours(String(selectedSupplier.lead_time_hours || 24));
      setMinOrderQty(String(selectedSupplier.min_order_quantity || 0));
      setReliabilityScore(String(selectedSupplier.reliability_score || 0.95));
      setIsCreatingNew(false);
      setError(null);
    } else if (isCreatingNew) {
      setName('');
      setContactName('');
      setEmail('');
      setPhone('');
      setLeadTimeHours('24');
      setMinOrderQty('10');
      setReliabilityScore('0.95');
      setError(null);
    } else if (suppliers.length > 0) {
      setSelectedSupplier(suppliers[0]);
    } else {
      setIsCreatingNew(true);
    }
  }, [selectedSupplier, isCreatingNew, suppliers]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Supplier name is required.');
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      await onSaveSupplier({
        id: isCreatingNew ? undefined : selectedSupplier?.id,
        name: name.trim(),
        contact_name: contactName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        lead_time_hours: Number(leadTimeHours),
        min_order_quantity: Number(minOrderQty),
        reliability_score: Number(reliabilityScore),
      });
      setIsCreatingNew(false);
    } catch (err: any) {
      setError(err.message || 'Failed to save supplier');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-3xl neu-card rounded-3xl p-6 border border-white/[0.08] shadow-2xl animate-scaleUp my-auto max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/[0.06] shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-2xl neu-well text-cyan-400 border border-cyan-500/20">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">Suppliers & Purveyors Directory</h3>
                <span className="text-[9px] font-mono font-semibold px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  PostgreSQL
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Configure delivery lead times and minimum order thresholds for AI purchase recommendations.
              </p>
            </div>
          </div>

          <button onClick={onClose} className="p-1.5 rounded-xl neu-btn text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 2-Column Body */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 overflow-y-auto flex-1 pr-1">
          
          {/* Left: Supplier List */}
          <div className="neu-well p-3 rounded-2xl flex flex-col justify-between max-h-80 md:max-h-full overflow-y-auto">
            <div>
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="text-[11px] font-mono font-bold uppercase text-slate-400">Suppliers ({suppliers.length})</span>
                <button
                  onClick={() => {
                    setSelectedSupplier(null);
                    setIsCreatingNew(true);
                  }}
                  className="neu-btn-primary text-[10px] font-bold px-2 py-1 rounded-lg text-white flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> New
                </button>
              </div>

              <div className="space-y-1.5">
                {suppliers.length === 0 ? (
                  <p className="text-xs text-slate-500 italic p-3 text-center">No suppliers in database yet.</p>
                ) : (
                  suppliers.map((sup) => (
                    <button
                      key={sup.id}
                      onClick={() => {
                        setSelectedSupplier(sup);
                        setIsCreatingNew(false);
                      }}
                      className={`w-full text-left p-2.5 rounded-xl text-xs transition-all cursor-pointer flex items-center justify-between border ${
                        selectedSupplier?.id === sup.id && !isCreatingNew
                          ? 'neu-btn-active border-cyan-500/40 text-white font-bold'
                          : 'neu-btn border-transparent text-slate-300 hover:text-white'
                      }`}
                    >
                      <div className="truncate mr-2">
                        <div className="truncate">{sup.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {sup.lead_time_hours}h lead • MOQ: {sup.min_order_quantity}
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right: Supplier Form */}
          <form onSubmit={handleSubmit} className="md:col-span-2 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-mono text-slate-300 mb-1">
                  Supplier / Purveyor Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Apex Prime Meats & Poultry"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-slate-300 mb-1">Contact Rep</label>
                  <input
                    type="text"
                    placeholder="e.g. Sarah Jenkins"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-300 mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="orders@supplier.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-300 mb-1">Phone</label>
                  <input
                    type="text"
                    placeholder="(555) 019-2834"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-slate-300 mb-1">
                    Delivery Lead Time (Hours) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={leadTimeHours}
                    onChange={(e) => setLeadTimeHours(e.target.value)}
                    className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-300 mb-1">
                    Min Order Qty (MOQ)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={minOrderQty}
                    onChange={(e) => setMinOrderQty(e.target.value)}
                    className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-300 mb-1">
                    Fulfillment Reliability (0-1)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.1"
                    max="1.0"
                    value={reliabilityScore}
                    onChange={(e) => setReliabilityScore(e.target.value)}
                    className="w-full neu-input rounded-xl px-3 py-2 text-xs text-white font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
              {!isCreatingNew && selectedSupplier && (
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm(`Delete supplier "${selectedSupplier.name}"?`)) {
                      await onDeleteSupplier(selectedSupplier.id);
                      setSelectedSupplier(null);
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
