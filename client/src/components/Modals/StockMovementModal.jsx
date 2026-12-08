import React, { useState, useEffect } from 'react';
import {
  X,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle,
  CheckCircle,
  HelpCircle,
  Boxes
} from 'lucide-react';
import { executeStockIn, executeStockOut, fetchInventory } from '../../services/api';
import { useInventory } from '../../context/InventoryContext';

const REASON_PRESETS_IN = [
  'Annual Budget Procurement Intake',
  'Central University Purchase Allocation',
  'Returned from Student Workshop',
  'Lab Equipment Replenishment',
  'Supplier Warranty Replacement Intake',
  'Audit Adjustment Surplus'
];

const REASON_PRESETS_OUT = [
  'Issued to MCA Project Teams',
  'Allocated to Faculty Research Lab',
  'Classroom Smart Board Installation',
  'Damaged / Write-off Allocation',
  'Temporary Loan to Inter-department Lab',
  'Routine Maintenance & Calibration'
];

export default function StockMovementModal({ isOpen, onClose, preselectedItem, initialType = 'IN' }) {
  const { triggerRefresh, showToast } = useInventory();

  const [type, setType] = useState(initialType);
  const [items, setItems] = useState([]);
  const [selectedItemId, setSelectedItemId] = useState(preselectedItem?._id || '');
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState('');
  const [performedBy, setPerformedBy] = useState('Department Admin');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadItems();
      setType(initialType);
      setSelectedItemId(preselectedItem?._id || '');
      setQuantity(1);
      setReason('');
      setNotes('');
      setError('');
    }
  }, [isOpen, preselectedItem, initialType]);

  const loadItems = async () => {
    try {
      const res = await fetchInventory({ limit: 100, sortBy: 'name', sortOrder: 'asc' });
      if (res.data) {
        setItems(res.data);
        if (!selectedItemId && res.data.length > 0) {
          setSelectedItemId(res.data[0]._id);
        }
      }
    } catch (err) {
      console.error('Failed to load items list', err);
    }
  };

  const currentItem = items.find(i => i._id === selectedItemId) || preselectedItem;
  const currentStock = currentItem ? currentItem.quantity : 0;
  const parsedQty = parseInt(quantity, 10) || 0;

  // Real-time stock calculation
  const calculatedStock = type === 'IN'
    ? currentStock + parsedQty
    : currentStock - parsedQty;

  const isInvalidOut = type === 'OUT' && (parsedQty > currentStock || parsedQty <= 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedItemId) {
      setError('Please select an inventory item');
      return;
    }

    if (parsedQty <= 0) {
      setError('Quantity must be a positive integer greater than zero');
      return;
    }

    if (type === 'OUT' && parsedQty > currentStock) {
      setError(`Cannot issue ${parsedQty} units. Available stock is only ${currentStock} ${currentItem?.unit || 'units'}.`);
      return;
    }

    if (!reason.trim()) {
      setError('Reason for stock movement is required for academic audit compliance');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        itemId: selectedItemId,
        quantity: parsedQty,
        reason: reason.trim(),
        performedBy: performedBy.trim(),
        notes: notes.trim()
      };

      if (type === 'IN') {
        const res = await executeStockIn(payload);
        showToast(res.message || 'Stock In recorded successfully!', 'success');
      } else {
        const res = await executeStockOut(payload);
        showToast(res.message || 'Stock Out recorded successfully!', 'success');
      }

      triggerRefresh();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to process stock movement');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header with Type Selector Tabs */}
        <div className="px-6 pt-5 pb-3 bg-gradient-to-r from-slate-50 via-blue-50/20 to-slate-50 border-b border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-[#182B49]">Stock Movement Operation</h2>
              <p className="text-xs text-slate-500">Atomic stock adjustment with full transaction audit log</p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Operation Type Switcher */}
          <div className="flex rounded-xl p-1 bg-slate-200/70 border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setType('IN');
                setError('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                type === 'IN'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>STOCK IN (+ Incoming)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setType('OUT');
                setError('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                type === 'OUT'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowDownRight className="w-4 h-4" />
              <span>STOCK OUT (- Outgoing)</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Select Inventory Item */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Select Inventory Item <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedItemId}
              onChange={(e) => setSelectedItemId(e.target.value)}
              required
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm bg-slate-50/40 focus:bg-white font-medium"
            >
              <option value="">-- Choose an item --</option>
              {items.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name} [{item.itemCode}] - Current Stock: {item.quantity} {item.unit}
                </option>
              ))}
            </select>
          </div>

          {/* Real-Time Calculation Preview Card */}
          {currentItem && (
            <div className={`p-4 rounded-xl border transition-all ${
              type === 'IN'
                ? 'bg-emerald-50/50 border-emerald-200/80'
                : isInvalidOut
                ? 'bg-rose-50/80 border-rose-300'
                : 'bg-blue-50/50 border-blue-200/80'
            }`}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700">Stock Calculation Preview:</span>
                <span className="text-slate-500 font-mono text-[11px]">{currentItem.location}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-2 pt-2 border-t border-slate-200/60 text-center">
                <div className="bg-white/80 p-2 rounded-lg border border-slate-100">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Previous</span>
                  <span className="text-lg font-black text-slate-700 font-mono">{currentStock}</span>
                </div>

                <div className="bg-white/80 p-2 rounded-lg border border-slate-100 flex flex-col justify-center">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Movement</span>
                  <span className={`text-lg font-black font-mono ${type === 'IN' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {type === 'IN' ? `+${parsedQty}` : `-${parsedQty}`}
                  </span>
                </div>

                <div className="bg-white/80 p-2 rounded-lg border border-slate-100">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Updated Stock</span>
                  <span className={`text-lg font-black font-mono ${calculatedStock < 0 ? 'text-rose-600' : 'text-[#182B49]'}`}>
                    {calculatedStock}
                  </span>
                </div>
              </div>

              {type === 'OUT' && parsedQty > currentStock && (
                <p className="text-[11px] font-semibold text-rose-600 mt-2 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Insufficient stock! Quantity exceeds available level ({currentStock}).</span>
                </p>
              )}
            </div>
          )}

          {/* Quantity Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {type === 'IN' ? 'Incoming' : 'Outgoing'} Quantity ({currentItem?.unit || 'Units'}) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              max={type === 'OUT' ? currentStock : undefined}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm font-mono font-bold bg-slate-50/40 focus:bg-white"
            />
          </div>

          {/* Reason Input with Presets */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700">
                Reason / Purpose <span className="text-rose-500">*</span>
              </label>
              <span className="text-[11px] text-slate-400">Required for audit trail</span>
            </div>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Annual Budget Procurement Intake"
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm bg-slate-50/40 focus:bg-white"
            />

            {/* Common Preset Buttons */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {(type === 'IN' ? REASON_PRESETS_IN : REASON_PRESETS_OUT).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setReason(preset)}
                  className="px-2 py-1 rounded-md text-[10px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Performed By & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Authorized Staff / Custodian
              </label>
              <input
                type="text"
                value={performedBy}
                onChange={(e) => setPerformedBy(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm bg-slate-50/40 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Additional Notes / Reference
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Grant ref, student roll nos, etc."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm bg-slate-50/40 focus:bg-white"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || isInvalidOut}
              className={`px-5 py-2 rounded-xl text-sm font-semibold text-white shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                type === 'IN'
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/25'
                  : 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/25'
              }`}
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Processing...</span>
                </>
              ) : type === 'IN' ? (
                <>
                  <ArrowUpRight className="w-4 h-4" />
                  <span>Confirm Stock In (+{parsedQty})</span>
                </>
              ) : (
                <>
                  <ArrowDownRight className="w-4 h-4" />
                  <span>Confirm Stock Out (-{parsedQty})</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

