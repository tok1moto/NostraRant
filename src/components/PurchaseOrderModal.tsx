import React, { useState } from 'react';
import {
  X,
  Printer,
  Download,
  Check,
  ShoppingBag,
  Send,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  FullSupplyChainOptimizationResult,
  InputPayload,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#0E131F] border border-white/[0.06] rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col neu-raised overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.05] bg-[#0B0F17]/90 print:hidden">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl neu-well text-emerald-400 border border-emerald-500/20">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">Purchase Order Requisition & Dispatch</h3>
              <p className="text-xs text-slate-400">Optimized supplier requisition based on AI predictive forecast.</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg neu-btn text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable PO Sheet */}
        <div className="flex-1 p-6 overflow-y-auto bg-[#0B0F17] text-slate-200">
          <div className="neu-well rounded-2xl p-6">
            
            {/* PO Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-5 border-b border-white/[0.05] gap-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-lg font-bold text-white tracking-tight">NostraRant</span>
                  <span className="text-[9px] font-mono px-2 py-0.5 rounded-md neu-well-sm text-emerald-400 font-bold border border-emerald-500/20">
                    OFFICIAL REQUISITION
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Buyer: <span className="text-white font-semibold">{payload.restaurant.name}</span> ({payload.restaurant.cuisine_type})
                </p>
                <p className="text-[11px] text-slate-400">{payload.restaurant.address || 'Standard Location'}</p>
              </div>

              <div className="text-left sm:text-right font-mono text-xs">
                <div className="font-bold text-emerald-400">{poNumber}</div>
                <div className="text-slate-300 mt-0.5">Date: {payload.prediction_date}</div>
                <div className="text-slate-400 text-[11px]">
                  Est. Delivery: {deliveryDate.toISOString().slice(0, 10)} ({supplier.lead_time_hours}h Lead)
                </div>
              </div>
            </div>

            {/* Vendor & Requisition Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-b border-white/[0.05] text-xs">
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Vendor / Supplier:
                </span>
                <div className="font-semibold text-white">{supplier.name || supplier.supplier_id}</div>
                <div className="text-slate-400 font-mono text-[11px]">ID: {supplier.supplier_id}</div>
                <div className="text-slate-400 font-mono text-[11px]">Lead Time: {supplier.lead_time_hours} Hours</div>
              </div>

              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block mb-1">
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
                  <tr className="text-slate-400 uppercase font-mono font-semibold text-[10px] border-b border-white/[0.05] pb-2">
                    <th className="pb-2">Item ID & Description</th>
                    <th className="pb-2 text-center">Unit</th>
                    <th className="pb-2 text-center">Quantity</th>
                    <th className="pb-2 text-right">Unit Price</th>
                    <th className="pb-2 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04] font-mono">
                  {orderItems.map((item) => {
                    const raw = payload.inventory_snapshot.find((i) => i.item_id === item.item_id);
                    const unitCost = raw ? raw.unit_cost : 8.0;
                    return (
                      <tr key={item.item_id} className="py-2.5">
                        <td className="py-2.5 font-medium text-white">
                          <div className="font-sans font-semibold">{item.item_name}</div>
                          <div className="text-[10px] text-slate-400">{item.item_id}</div>
                        </td>
                        <td className="py-2.5 text-center text-slate-300">{raw?.unit || 'lbs'}</td>
                        <td className="py-2.5 text-center font-bold text-emerald-400 tabular-nums">
                          {item.recommendation.suggested_order_quantity}
                        </td>
                        <td className="py-2.5 text-right text-slate-300 tabular-nums">${unitCost.toFixed(2)}</td>
                        <td className="py-2.5 text-right font-bold text-white tabular-nums">
                          ${item.recommendation.total_cost.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="pt-4 border-t border-white/[0.05] flex justify-between items-end">
              <div className="text-xs text-slate-400 font-mono">
                <span>Lines: </span>
                <span className="font-semibold text-white">{orderItems.length} lines ({totalUnits} units)</span>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-400 mr-2 font-mono">Total Requisition:</span>
                <span className="text-xl font-bold text-emerald-400 font-mono tabular-nums">${totalCost.toFixed(2)}</span>
              </div>
            </div>

          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-white/[0.05] bg-[#0B0F17]/90 print:hidden">
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl neu-btn text-slate-200 text-xs font-medium cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print PO</span>
            </button>
            <button
              onClick={handleExportCsv}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl neu-btn text-slate-200 text-xs font-medium cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="flex items-center space-x-2.5">
            <button
              onClick={handleConfirmOrder}
              disabled={isOrdered || orderItems.length === 0}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl neu-btn-primary text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {isOrdered ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Order Dispatched!</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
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
