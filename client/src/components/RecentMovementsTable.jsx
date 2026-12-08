import React from 'react';
import { ArrowUpRight, ArrowDownRight, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function RecentMovementsTable({ movements = [] }) {
  if (!movements || movements.length === 0) {
    return (
      <div className="p-8 text-center text-slate-400 text-sm">
        No stock transactions recorded yet.
      </div>
    );
  }

  const formatRelativeTime = (dateStr) => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString();
    } catch {
      return 'Recently';
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs md:text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            <th className="pb-3 px-3">Type</th>
            <th className="pb-3 px-3">Item</th>
            <th className="pb-3 px-3 text-right">Qty</th>
            <th className="pb-3 px-3 hidden md:table-cell">Reason</th>
            <th className="pb-3 px-3 text-right">Time</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {movements.map((txn) => {
            const isIncoming = txn.type === 'IN';
            return (
              <tr key={txn._id} className="hover:bg-slate-50/70 transition-colors">
                {/* Type Badge */}
                <td className="py-3 px-3 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                      isIncoming
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                        : 'bg-rose-50 text-rose-700 border border-rose-200/60'
                    }`}
                  >
                    {isIncoming ? (
                      <ArrowUpRight className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <ArrowDownRight className="w-3 h-3 text-rose-600" />
                    )}
                    {isIncoming ? 'Stock In' : 'Stock Out'}
                  </span>
                </td>

                {/* Item Name & Code */}
                <td className="py-3 px-3 whitespace-nowrap">
                  <div className="font-semibold text-slate-800 text-xs md:text-sm truncate max-w-[160px] md:max-w-[200px]">
                    {txn.item?.name || 'Inventory Item'}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    {txn.item?.itemCode || 'CODE-N/A'}
                  </div>
                </td>

                {/* Quantity */}
                <td className="py-3 px-3 whitespace-nowrap text-right font-bold">
                  <span className={isIncoming ? 'text-emerald-600' : 'text-slate-800'}>
                    {isIncoming ? `+${txn.quantity}` : `-${txn.quantity}`}
                  </span>
                  <span className="text-[10px] text-slate-400 ml-1 font-normal">
                    {txn.item?.unit || 'Units'}
                  </span>
                </td>

                {/* Reason */}
                <td className="py-3 px-3 hidden md:table-cell text-slate-500 text-xs truncate max-w-[200px]">
                  {txn.reason}
                </td>

                {/* Timestamp */}
                <td className="py-3 px-3 whitespace-nowrap text-right text-slate-400 text-xs font-mono">
                  {formatRelativeTime(txn.timestamp)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="pt-3 border-t border-slate-100 flex justify-end">
        <Link
          to="/stock"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#4779E8] hover:text-[#3665D6] transition-colors"
        >
          <span>View all stock logs</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

