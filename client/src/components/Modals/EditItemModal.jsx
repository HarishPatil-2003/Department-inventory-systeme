import React, { useState, useEffect } from 'react';
import { X, Save, Lock, ArrowLeftRight, AlertCircle } from 'lucide-react';
import { updateInventoryItem, fetchCategories } from '../../services/api';
import { useInventory } from '../../context/InventoryContext';

const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Communication',
  'MCA Department',
  'Robotics & IoT Center',
  'Administrative Office',
  'Central Physics Lab'
];

const UNITS = ['Pieces', 'Units', 'Boxes', 'Sets', 'Kits', 'Rolls', 'Meters'];
const CONDITIONS = ['New', 'Good', 'Damaged'];

export default function EditItemModal({ isOpen, onClose, item }) {
  const { triggerRefresh, showToast, openStockModal } = useInventory();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    itemCode: '',
    category: '',
    department: '',
    description: '',
    minThreshold: 5,
    unit: 'Units',
    location: '',
    condition: 'Good'
  });

  useEffect(() => {
    if (isOpen && item) {
      loadCategories();
      setError('');
      setFormData({
        name: item.name || '',
        itemCode: item.itemCode || '',
        category: item.category?._id || item.category || '',
        department: item.department || 'Computer Science & Engineering',
        description: item.description || '',
        minThreshold: item.minThreshold ?? 5,
        unit: item.unit || 'Units',
        location: item.location || '',
        condition: item.condition || 'Good'
      });
    }
  }, [isOpen, item]);

  const loadCategories = async () => {
    try {
      const res = await fetchCategories();
      if (res.data) {
        setCategories(res.data);
      }
    } catch (err) {
      console.error('Failed to load categories', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('Item name cannot be empty');
      return;
    }

    if (!formData.location.trim()) {
      setError('Storage location is required');
      return;
    }

    setLoading(true);
    try {
      await updateInventoryItem(item._id, {
        ...formData,
        minThreshold: parseInt(formData.minThreshold, 10) || 0
      });

      showToast(`Item "${formData.name}" updated successfully!`, 'success');
      triggerRefresh();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to update item details');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-50 to-blue-50/40 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#182B49]">Edit Inventory Item</h2>
            <p className="text-xs text-slate-500 font-mono">Code: {item.itemCode}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Business Rule Banner: Stock Modification Locked */}
          <div className="p-3.5 rounded-xl bg-blue-50/80 border border-blue-200/80 flex items-start gap-3">
            <Lock className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
            <div className="flex-1 text-xs">
              <p className="font-bold text-blue-900">
                Current Stock Level: {item.quantity} {item.unit}
              </p>
              <p className="text-blue-700 mt-0.5">
                Arbitrary quantity changes are restricted to ensure transaction audit trails stay accurate. To change quantity, perform Stock In or Stock Out.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openStockModal(item, 'IN');
                }}
                className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-white text-blue-700 hover:bg-blue-100/50 border border-blue-300 shadow-2xs transition-all cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Adjust Stock via Movement</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Item Name */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Item Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm bg-slate-50/40 focus:bg-white"
              />
            </div>

            {/* Item Code */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Item Code / Tag
              </label>
              <input
                type="text"
                value={formData.itemCode}
                onChange={(e) => setFormData({ ...formData, itemCode: e.target.value.toUpperCase() })}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm font-mono uppercase bg-slate-50/40 focus:bg-white"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm bg-slate-50/40 focus:bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Department */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Department
              </label>
              <select
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm bg-slate-50/40 focus:bg-white"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {/* Storage Location */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Storage Location <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm bg-slate-50/40 focus:bg-white"
              />
            </div>

            {/* Minimum Stock Threshold */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Minimum Stock Threshold
              </label>
              <input
                type="number"
                min="0"
                value={formData.minThreshold}
                onChange={(e) => setFormData({ ...formData, minThreshold: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm bg-slate-50/40 focus:bg-white font-mono"
              />
            </div>

            {/* Unit */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Unit
              </label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm bg-slate-50/40 focus:bg-white"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>

            {/* Condition */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Current Condition
              </label>
              <select
                value={formData.condition}
                onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm bg-slate-50/40 focus:bg-white"
              >
                {CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Description / Remarks
              </label>
              <textarea
                rows="2"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm bg-slate-50/40 focus:bg-white resize-none"
              />
            </div>
          </div>

          {/* Footer Actions */}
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
              disabled={loading}
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#4779E8] hover:bg-[#3665D6] shadow-md shadow-blue-500/25 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

