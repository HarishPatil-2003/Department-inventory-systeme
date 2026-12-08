import React from 'react';
import { AlertCircle, PlusCircle, ArrowRight } from 'lucide-react';
import { useInventory } from '../context/InventoryContext';

export default function LowStockAlerts({ alerts = [] }) {
  const { openStockModal } = useInventory();

  if (!alerts || alerts.length === 0) {
    return (
      <div className="p-6 text-center text-slate-400 text-xs">
        <span className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-2">
          ✓
        </span>
        All department inventory levels are healthy.
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {alerts.map((item) => {
        const isOutOfStock = item.quantity === 0;
        return (
          <div
            key={item._id}
            className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-all ${
              isOutOfStock
                ? 'bg-rose-50/60 border-rose-200/80'
                : 'bg-amber-50/60 border-amber-200/80'
            }`}
          >
            <div className="flex items-start gap-2.5 overflow-hidden">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                  isOutOfStock
                    ? 'bg-rose-100 text-rose-600'
                    : 'bg-amber-100 text-amber-600'
                }`}
              >
                <AlertCircle className="w-4 h-4" />
              </div>

              <div className="overflow-hidden">
                <p className="text-xs font-bold text-slate-800 truncate">
                  {item.name}
                </p>
                <p className="text-[10px] text-slate-500 font-mono">
                  {item.itemCode} • {item.location || 'Store'}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                      isOutOfStock
                        ? 'bg-rose-200/80 text-rose-800'
                        : 'bg-amber-200/80 text-amber-800'
                    }`}
                  >
                    {isOutOfStock ? '0 Available' : `${item.quantity} ${item.unit} left`}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Threshold: {item.minThreshold}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Restock button */}
            <button
              onClick={() => openStockModal(item, 'IN')}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white text-[#4779E8] hover:bg-blue-50 border border-blue-200 shadow-2xs shrink-0 flex items-center gap-1 transition-all cursor-pointer"
              title="Quick Stock In"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Restock</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}

