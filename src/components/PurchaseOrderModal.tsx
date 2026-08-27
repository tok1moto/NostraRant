import React, { useState } from 'react';
import {
  X,
  Printer,
  Download,
  Check,
  ShoppingBag,
  Building2,
  Calendar,
  Clock,
  Sparkles,
  Send,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  FullSupplyChainOptimizationResult,
  InputPayload,
  InventoryItem,
} from '../types/supplyChain';

interface PurchaseOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  payload: InputPayload;
  optimizationResult: FullSupplyChainOptimizationResult;
}

export const PurchaseOrderModal: React.FC<PurchaseOrderModalProps> = ({
  isOpen,
  onClose,
  payload,
  optimizationResult,
}) => {
  const [isOrdered, setIsOrdered] = useState<boolean>(false);

  if (!isOpen) return null;

  const orderItems = optimizationResult.items.filter(
    (i) => i.recommendation.suggested_order_quantity > 0
  );

  const supplier = payload.ordering_constraints.preferred_suppliers[0] || {
    supplier_id: 'SUPPLIER_A',
    name: 'Prime Purveyors Inc.',
    lead_time_hours: 24,
    price_per_unit: 8.10,
  };

  const totalCost = orderItems.reduce((s, i) => s + i.recommendation.total_cost, 0);
  const totalUnits = orderItems.reduce(
    (s, i) => s + i.recommendation.suggested_order_quantity,
    0
  );

  // Calculate delivery date based on lead time
  const orderDate = new Date(payload.prediction_date);
  const deliveryDate = new Date(orderDate.getTime() + supplier.lead_time_hours * 60 * 60 * 1000);

  const poNumber = `PO-${orderDate.getFullYear()}${(orderDate.getMonth() + 1)
    .toString()
    .padStart(2, '0')}${orderDate.getDate().toString().padStart(2, '0')}-084`;

  const handlePrint = () => {
    window.print();
  };

  const handleExportCsv = () => {
    const headers = ['PO Number', 'Item ID', 'Item Name', 'Quantity', 'Unit', 'Unit Price', 'Total Cost', 'Urgency'];
    const rows = orderItems.map((item) => {
      const raw = payload.inventory_snapshot.find((i) => i.item_id === item.item_id);
      const unitCost = raw ? raw.unit_cost : 8.0;
      return [
        poNumber,
        item.item_id,
        `"${item.item_name}"`,
        item.recommendation.suggested_order_quantity,
        raw?.unit || 'lbs',
        `$${unitCost.toFixed(2)}`,
        `$${item.recommendation.total_cost.toFixed(2)}`,
        item.recommendation.urgency,
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${poNumber}_NostraRant_Order.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleConfirmOrder = () => {
    setIsOrdered(true);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
    setTimeout(() => {
      setIsOrdered(false);
      onClose();
    }, 2200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-slate-950/80 print:hidden">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Purchase Order Generation & Dispatch</h3>
              <p className="text-xs text-slate-400">Optimized supplier requisition based on AI predictive forecast.</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable PO Sheet */}
        <div className="flex-1 p-6 overflow-y-auto bg-slate-950/90 text-slate-200">
          <div className="border border-white/10 rounded-2xl p-6 bg-slate-900/60 shadow-inner">
            
            {/* PO Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b border-white/10 gap-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-xl font-extrabold text-white">NostraRant</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                    OFFICIAL REQUISITION
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Buyer: <span className="text-white font-semibold">{payload.restaurant.name}</span> ({payload.restaurant.cuisine_type})
                </p>
                <p className="text-[11px] text-slate-400">{payload.restaurant.address || 'Standard Location'}</p>
              </div>

              <div className="text-left sm:text-right">
                <div className="text-xs font-mono font-bold text-emerald-400">{poNumber}</div>
                <div className="text-xs text-slate-300 mt-1">Issue Date: {payload.prediction_date}</div>
                <div className="text-xs text-slate-400">
                  Est. Delivery: {deliveryDate.toISOString().slice(0, 10)} ({supplier.lead_time_hours}h Lead Time)
                </div>
              </div>
            </div>

            {/* Vendor & Requisition Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-b border-white/10 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Vendor / Supplier:
                </span>
                <div className="font-semibold text-white">{supplier.name || supplier.supplier_id}</div>
                <div className="text-slate-400">Supplier ID: {supplier.supplier_id}</div>
                <div className="text-slate-400">Standard Lead Time: {supplier.lead_time_hours} Hours</div>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Order Objective & Constraints:
                </span>
                <div className="text-slate-300">Target Shift: {payload.prediction_day_of_week} Dinner Service</div>
                <div className="text-slate-300">Safety Buffer: 20% Dynamic Bayesian Buffer Applied</div>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="py-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 uppercase font-semibold text-[10px] border-b border-white/10 pb-2">
                    <th className="pb-2">Item ID & Description</th>
                    <th className="pb-2 text-center">Unit</th>
                    <th className="pb-2 text-center">Quantity</th>
                    <th className="pb-2 text-right">Unit Price</th>
                    <th className="pb-2 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {orderItems.map((item) => {
                    const raw = payload.inventory_snapshot.find((i) => i.item_id === item.item_id);
                    const unitCost = raw ? raw.unit_cost : 8.0;
                    return (
                      <tr key={item.item_id} className="py-2.5">
                        <td className="py-2.5 font-medium text-white">
                          <div>{item.item_name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{item.item_id}</div>
                        </td>
                        <td className="py-2.5 text-center text-slate-300">{raw?.unit || 'lbs'}</td>
                        <td className="py-2.5 text-center font-bold text-emerald-400">
                          {item.recommendation.suggested_order_quantity}
                        </td>
                        <td className="py-2.5 text-right text-slate-300">${unitCost.toFixed(2)}</td>
                        <td className="py-2.5 text-right font-bold text-white">
                          ${item.recommendation.total_cost.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="pt-4 border-t border-white/10 flex justify-between items-end">
              <div className="text-xs text-slate-400">
                <span>Total Items: </span>
                <span className="font-semibold text-white">{orderItems.length} lines ({totalUnits} total units)</span>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-400 mr-2">Grand Total Requisition:</span>
                <span className="text-2xl font-black text-emerald-400">${totalCost.toFixed(2)}</span>
              </div>
            </div>

          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-white/10 bg-slate-950/80 print:hidden">
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-white/10 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print PO</span>
            </button>
            <button
              onClick={handleExportCsv}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-white/10 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="flex items-center space-x-2.5">
            <button
              onClick={handleConfirmOrder}
              disabled={isOrdered || orderItems.length === 0}
              className="flex items-center space-x-2 px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-xs shadow-glow-emerald cursor-pointer transition-all hover:scale-105 disabled:opacity-50"
            >
              {isOrdered ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Order Dispatched!</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Confirm & Dispatch Requisition</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
