import React, { useState, useEffect } from 'react';
import {
  X,
  Boxes,
  MapPin,
  Building,
  Calendar,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  History,
  PlusCircle,
  MinusCircle,
  Edit3
} from 'lucide-react';
import { fetchInventoryItem } from '../../services/api';
import { useInventory } from '../../context/InventoryContext';

export default function ItemDetailsModal({ item, onClose, onEdit }) {
  const { openStockModal } = useInventory();
  const [details, setDetails] = useState(item);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (item?._id) {
      loadFullDetails(item._id);
    }
  }, [item?._id]);

  const loadFullDetails = async (id) => {
    setLoading(true);
    try {
      const res = await fetchInventoryItem(id);
      if (res.data) {
        setDetails(res.data);
      }
    } catch (err) {
      console.error('Failed to load full item details:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!item) return null;

  const currentStatus = details?.status || item.status || 'In Stock';
  const statusStyles = {
    'In Stock': 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    'Low Stock': 'bg-amber-50 text-amber-700 border-amber-200/80',
    'Out of Stock': 'bg-rose-50 text-rose-700 border-rose-200/80'
  };

  const conditionStyles = {
    'New': 'bg-blue-50 text-blue-700 border-blue-200/80',
    'Good': 'bg-slate-100 text-slate-700 border-slate-200',
    'Damaged': 'bg-rose-50 text-rose-700 border-rose-200/80'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-50 via-blue-50/30 to-slate-50 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-[#4779E8] shrink-0">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-[#182B49] truncate max-w-md">
                  {details.name}
                </h2>
                <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${statusStyles[currentStatus] || statusStyles['In Stock']}`}>
                  {currentStatus}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Item Code: <span className="text-slate-700 font-bold">{details.itemCode}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Current Stock</span>
              <p className="text-2xl font-black text-[#182B49] mt-0.5">
                {details.quantity} <span className="text-xs font-normal text-slate-500">{details.unit}</span>
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Min Threshold</span>
              <p className="text-2xl font-black text-slate-700 mt-0.5">
                {details.minThreshold} <span className="text-xs font-normal text-slate-500">{details.unit}</span>
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Condition</span>
              <div className="mt-1">
                <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold border ${conditionStyles[details.condition] || conditionStyles['Good']}`}>
                  {details.condition || 'Good'}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/60">
              <span className="text-[11px] font-semibold text-slate-400 uppercase">Category</span>
              <p className="text-xs font-bold text-slate-800 mt-1 truncate">
                {details.category?.name || 'General'}
              </p>
            </div>
          </div>

          {/* Detailed Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-3 p-4 rounded-xl bg-slate-50/60 border border-slate-100">
              <div className="flex items-center gap-2 text-slate-600">
                <Building className="w-4 h-4 text-slate-400" />
                <span className="font-semibold text-slate-700">Department:</span>
                <span className="text-slate-900">{details.department}</span>
              </div>

              <div className="flex items-center gap-2 text-slate-600">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span className="font-semibold text-slate-700">Storage Location:</span>
                <span className="text-slate-900">{details.location}</span>
              </div>

              <div className="flex items-center gap-2 text-slate-600">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span className="font-semibold text-slate-700">Registered On:</span>
                <span className="text-slate-900">
                  {details.createdAt ? new Date(details.createdAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50/60 border border-slate-100">
              <span className="font-bold text-slate-700 block mb-1">Specifications / Notes:</span>
              <p className="text-slate-600 leading-relaxed">
                {details.description || 'No additional specifications provided for this asset.'}
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              onClick={() => {
                onClose();
                openStockModal(details, 'IN');
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Stock In (+ Incoming)</span>
            </button>

            <button
              onClick={() => {
                onClose();
                openStockModal(details, 'OUT');
              }}
              disabled={details.quantity === 0}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <MinusCircle className="w-4 h-4" />
              <span>Stock Out (- Outgoing)</span>
            </button>

            <button
              onClick={() => {
                onClose();
                onEdit(details);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors ml-auto cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Details</span>
            </button>
          </div>

          {/* Transaction Movement History for this Item */}
          <div className="pt-2">
            <div className="flex items-center gap-2 mb-3">
              <History className="w-4 h-4 text-[#4779E8]" />
              <h3 className="text-sm font-bold text-[#182B49]">
                Transaction Audit History ({details.transactions?.length || 0})
              </h3>
            </div>

            {loading ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading historical audit logs...</div>
            ) : !details.transactions || details.transactions.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400 rounded-xl bg-slate-50 border border-slate-100">
                No stock movement transactions recorded yet for this item.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="py-2.5 px-3">Type</th>
                      <th className="py-2.5 px-3">Change</th>
                      <th className="py-2.5 px-3">Stock Before / After</th>
                      <th className="py-2.5 px-3">Reason</th>
                      <th className="py-2.5 px-3">Ref Code</th>
                      <th className="py-2.5 px-3 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {details.transactions.map((tx) => {
                      const isIn = tx.type === 'IN';
                      return (
                        <tr key={tx._id} className="hover:bg-slate-50/50">
                          <td className="py-2.5 px-3">
                            <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              isIn
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}>
                              {isIn ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                              {tx.type}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-bold font-mono">
                            <span className={isIn ? 'text-emerald-600' : 'text-rose-600'}>
                              {isIn ? `+${tx.quantity}` : `-${tx.quantity}`}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">
                            {tx.previousQuantity} → {tx.newQuantity}
                          </td>
                          <td className="py-2.5 px-3 text-slate-700 max-w-[200px] truncate" title={tx.reason}>
                            {tx.reason}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[10px] text-slate-400">
                            {tx.referenceNumber}
                          </td>
                          <td className="py-2.5 px-3 text-right text-slate-400 whitespace-nowrap">
                            {new Date(tx.timestamp).toLocaleDateString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

