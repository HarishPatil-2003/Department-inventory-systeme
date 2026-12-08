import React, { useState, useEffect } from 'react';
import { X, Plus, Sparkles, AlertCircle } from 'lucide-react';
import { createInventoryItem, fetchCategories } from '../../services/api';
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

export default function AddItemModal({ isOpen, onClose }) {
  const { triggerRefresh, showToast } = useInventory();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    itemCode: '',
    category: '',
    department: 'Computer Science & Engineering',
    description: '',
    quantity: 1,
    minThreshold: 5,
    unit: 'Units',
    location: '',
    condition: 'New'
  });

  useEffect(() => {
    if (isOpen) {
      loadCategories();
      setError('');
    }
  }, [isOpen]);

  const loadCategories = async () => {
    try {
      const res = await fetchCategories();
      if (res.data) {
        setCategories(res.data);
        if (res.data.length > 0 && !formData.category) {
          setFormData(prev => ({ ...prev, category: res.data[0]._id }));
        }
      }
    } catch (err) {
      console.error('Failed to load categories for modal', err);
    }
  };

  const handleGenerateCode = () => {
    const deptPrefix = formData.department
      .split(' ')
      .map(w => w[0])
      .join('')
      .slice(0, 3)
      .toUpperCase() || 'ITM';
    const random = Math.floor(1000 + Math.random() * 9000);
    setFormData(prev => ({ ...prev, itemCode: `${deptPrefix}-${random}` }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('Item name is required');
      return;
    }

    if (!formData.category) {
      setError('Please select a category');
      return;
    }

    if (!formData.location.trim()) {
      setError('Storage location is required (e.g. Lab 3, Shelf B)');
      return;
    }

    setLoading(true);
    try {
      const res = await createInventoryItem({
        ...formData,
        quantity: parseInt(formData.quantity, 10) || 0,
        minThreshold: parseInt(formData.minThreshold, 10) || 0
      });

      showToast(`Item "${formData.name}" added to inventory successfully!`, 'success');
      triggerRefresh();
      onClose();

      // Reset form
      setFormData({
        name: '',
        itemCode: '',
        category: categories[0]?._id || '',
        department: 'Computer Science & Engineering',
        description: '',
        quantity: 1,
        minThreshold: 5,
        unit: 'Units',
        location: '',
        condition: 'New'
      });
    } catch (err) {
      setError(err.message || 'Failed to create item');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-50 to-blue-50/40 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#182B49]">Add New Inventory Item</h2>
            <p className="text-xs text-slate-500">Register new departmental equipment or asset</p>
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
                placeholder="e.g. Dell Precision 3660 Workstation"
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm bg-slate-50/40 focus:bg-white"
              />
            </div>

            {/* Item Code & Auto-generator */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700">
                  Item Code / Asset ID
                </label>
                <button
                  type="button"
                  onClick={handleGenerateCode}
                  className="text-[11px] font-semibold text-[#4779E8] hover:text-[#3665D6] flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Generate Code</span>
                </button>
              </div>
              <input
                type="text"
                value={formData.itemCode}
                onChange={(e) => setFormData({ ...formData, itemCode: e.target.value.toUpperCase() })}
                placeholder="e.g. CS-WS-101 (or auto-generate)"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm font-mono uppercase bg-slate-50/40 focus:bg-white"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm bg-slate-50/40 focus:bg-white"
              >
                {categories.length === 0 && <option value="">No categories created yet</option>}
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
                Department <span className="text-rose-500">*</span>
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
                placeholder="e.g. CS Lab 3 - Cabinet 2B"
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm bg-slate-50/40 focus:bg-white"
              />
            </div>

            {/* Initial Quantity */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Initial Stock Quantity
              </label>
              <input
                type="number"
                min="0"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm bg-slate-50/40 focus:bg-white font-mono"
              />
              <p className="text-[10px] text-slate-400 mt-0.5">
                Will record an initial Stock In audit log entry.
              </p>
            </div>

            {/* Min Threshold */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Minimum Stock Threshold
              </label>
              <input
                type="number"
                min="0"
                value={formData.minThreshold}
                onChange={(e) => setFormData({ ...formData, minThreshold: e.target.value })}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-sm bg-slate-50/40 focus:bg-white font-mono"
              />
              <p className="text-[10px] text-slate-400 mt-0.5">
                Triggers Low Stock warning when quantity drops to this value.
              </p>
            </div>

            {/* Unit */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Unit of Measurement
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
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Condition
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
                Item Description / Specifications
              </label>
              <textarea
                rows="2"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Hardware specs, model number, warranty notes, grant funding code, etc."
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
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Create Item</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

