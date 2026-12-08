import React, { useState, useEffect } from 'react';
import {
  Boxes,
  Search,
  Filter,
  Plus,
  ArrowUpDown,
  Eye,
  Edit,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Package,
  Layers,
  Building2,
  MapPin,
  AlertTriangle
} from 'lucide-react';
import { fetchInventory, fetchCategories, deleteInventoryItem } from '../services/api';
import { useInventory } from '../context/InventoryContext';
import AddItemModal from '../components/Modals/AddItemModal';
import EditItemModal from '../components/Modals/EditItemModal';
import ItemDetailsModal from '../components/Modals/ItemDetailsModal';
import DeleteConfirmModal from '../components/Modals/DeleteConfirmModal';

export default function Inventory() {
  const {
    refreshKey,
    triggerRefresh,
    showToast,
    addItemModalOpen,
    openAddItemModal,
    closeAddItemModal,
    openStockModal
  } = useInventory();

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  // Filters & Search state
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [condition, setCondition] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  // Modals state
  const [editingItem, setEditingItem] = useState(null);
  const [viewingItem, setViewingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadInventory();
  }, [refreshKey, pagination.page, category, status, condition, sortBy, sortOrder]);

  const loadCategories = async () => {
    try {
      const res = await fetchCategories();
      if (res.data) setCategories(res.data);
    } catch (err) {
      console.error('Failed to load categories', err);
    }
  };

  const loadInventory = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        search: search.trim() || undefined,
        category: category !== 'all' ? category : undefined,
        status: status !== 'all' ? status : undefined,
        condition: condition !== 'all' ? condition : undefined,
        sortBy,
        sortOrder
      };
      const res = await fetchInventory(params);
      if (res.data) {
        setItems(res.data);
        if (res.pagination) {
          setPagination(prev => ({
            ...prev,
            page: res.pagination.page,
            totalPages: res.pagination.totalPages,
            total: res.pagination.total
          }));
        }
      }
    } catch (err) {
      console.error('Failed to load inventory', err);
      showToast(err.message || 'Failed to load inventory items', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, page: 1 }));
    loadInventory();
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    setDeleteLoading(true);
    setDeleteError('');
    try {
      await deleteInventoryItem(deletingItem._id);
      showToast(`Item "${deletingItem.name}" deleted successfully`, 'success');
      setDeletingItem(null);
      triggerRefresh();
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete item');
    } finally {
      setDeleteLoading(false);
    }
  };

  const getStatusBadge = (item) => {
    const isOut = item.quantity === 0;
    const isLow = !isOut && item.quantity <= item.minThreshold;

    if (isOut) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200/80">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
          Out of Stock
        </span>
      );
    }
    if (isLow) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200/80">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          Low Stock
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        In Stock
      </span>
    );
  };

  const getConditionBadge = (condition) => {
    const map = {
      New: 'bg-blue-50 text-blue-700 border-blue-200/60',
      Good: 'bg-slate-100 text-slate-700 border-slate-200',
      Damaged: 'bg-rose-50 text-rose-700 border-rose-200/80'
    };
    return (
      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${map[condition] || map.Good}`}>
        {condition || 'Good'}
      </span>
    );
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-300">
      {/* Top Header & Fast Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-[#182B49] tracking-tight">
            Inventory Assets & Equipment
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage departmental stock catalog, equipment conditions, and storage coordinates.
          </p>
        </div>

        <button
          onClick={openAddItemModal}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#4779E8] hover:bg-[#3665D6] shadow-md shadow-blue-500/25 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Item</span>
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="p-4 rounded-2xl glass-card neu-flat border border-slate-100 space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by item name, item code, location, or department..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-xs sm:text-sm bg-slate-50/50 focus:bg-white transition-all"
            />
          </div>

          <button
            type="submit"
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#182B49] hover:bg-[#101D33] shadow-xs transition-colors cursor-pointer"
          >
            Search
          </button>

          {(search || category !== 'all' || status !== 'all' || condition !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('all');
                setStatus('all');
                setCondition('all');
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              Reset Filters
            </button>
          )}
        </form>

        {/* Filter Dropdowns */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-100 text-xs">
          {/* Category Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-700 focus:outline-hidden focus:ring-1 focus:ring-[#4779E8]"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Stock Status
            </label>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-700 focus:outline-hidden focus:ring-1 focus:ring-[#4779E8]"
            >
              <option value="all">All Statuses</option>
              <option value="in_stock">In Stock</option>
              <option value="low_stock">Low Stock</option>
              <option value="out_of_stock">Out of Stock</option>
            </select>
          </div>

          {/* Condition Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Condition
            </label>
            <select
              value={condition}
              onChange={(e) => {
                setCondition(e.target.value);
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-700 focus:outline-hidden focus:ring-1 focus:ring-[#4779E8]"
            >
              <option value="all">All Conditions</option>
              <option value="New">New</option>
              <option value="Good">Good</option>
              <option value="Damaged">Damaged</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Sort By
            </label>
            <div className="flex gap-1.5">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-700 focus:outline-hidden focus:ring-1 focus:ring-[#4779E8]"
              >
                <option value="createdAt">Date Created</option>
                <option value="name">Name</option>
                <option value="quantity">Quantity</option>
                <option value="itemCode">Item Code</option>
              </select>
              <button
                type="button"
                onClick={() => setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'))}
                className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors"
                title={`Sort ${sortOrder === 'asc' ? 'Ascending' : 'Descending'}`}
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Inventory Items Table */}
      <div className="rounded-2xl glass-card neu-flat border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-[#4779E8] animate-spin mx-auto" />
            <p className="text-xs text-slate-500 font-medium">Fetching real-time inventory records from MongoDB...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center max-w-sm mx-auto space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center mx-auto">
              <Boxes className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">No Inventory Items Found</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              No equipment matched your active search or filter criteria. Try resetting filters or register a new item.
            </p>
            <button
              onClick={openAddItemModal}
              className="mt-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#4779E8] hover:bg-[#3665D6] shadow-md transition-all cursor-pointer"
            >
              + Register First Item
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead className="bg-slate-50/80 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-4">Item & Code</th>
                  <th className="py-3.5 px-3">Category</th>
                  <th className="py-3.5 px-3">Department & Location</th>
                  <th className="py-3.5 px-3 text-center">Condition</th>
                  <th className="py-3.5 px-3 text-right">Stock Level</th>
                  <th className="py-3.5 px-3 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr
                    key={item._id}
                    className="hover:bg-slate-50/70 transition-colors group"
                  >
                    {/* Name & Code */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#182B49] text-sm group-hover:text-[#4779E8] transition-colors cursor-pointer"
                        onClick={() => setViewingItem(item)}
                      >
                        {item.name}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                        {item.itemCode}
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700">
                        <Layers className="w-3 h-3 text-slate-400" />
                        {item.category?.name || 'Uncategorized'}
                      </span>
                    </td>

                    {/* Department & Location */}
                    <td className="py-3.5 px-3 text-xs">
                      <div className="font-medium text-slate-700 truncate max-w-[180px]">
                        {item.department}
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 truncate max-w-[180px]">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>{item.location}</span>
                      </div>
                    </td>

                    {/* Condition */}
                    <td className="py-3.5 px-3 text-center whitespace-nowrap">
                      {getConditionBadge(item.condition)}
                    </td>

                    {/* Stock Quantity */}
                    <td className="py-3.5 px-3 text-right whitespace-nowrap">
                      <span className="font-black text-[#182B49] text-base font-mono">
                        {item.quantity}
                      </span>
                      <span className="text-[10px] text-slate-400 ml-1">
                        {item.unit}
                      </span>
                      <div className="text-[10px] text-slate-400 font-mono">
                        Min: {item.minThreshold}
                      </div>
                    </td>

                    {/* Stock Status */}
                    <td className="py-3.5 px-3 text-center whitespace-nowrap">
                      {getStatusBadge(item)}
                    </td>

                    {/* Action Buttons */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1">
                        {/* Quick Stock In */}
                        <button
                          onClick={() => openStockModal(item, 'IN')}
                          className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
                          title="Stock In (+)"
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </button>

                        {/* Quick Stock Out */}
                        <button
                          onClick={() => openStockModal(item, 'OUT')}
                          disabled={item.quantity === 0}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                          title="Stock Out (-)"
                        >
                          <ArrowDownRight className="w-4 h-4" />
                        </button>

                        {/* View Details */}
                        <button
                          onClick={() => setViewingItem(item)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                          title="View Details & History"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* Edit Item */}
                        <button
                          onClick={() => setEditingItem(item)}
                          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                          title="Edit Item Details"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        {/* Delete Item */}
                        <button
                          onClick={() => setDeletingItem(item)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Delete Item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Showing <span className="font-semibold text-slate-800">{items.length}</span> of{' '}
            <span className="font-semibold text-slate-800">{pagination.total}</span> total department assets
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
              disabled={pagination.page <= 1}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="px-3 py-1 rounded-lg bg-white border border-slate-200 font-bold font-mono text-slate-800">
              Page {pagination.page} / {pagination.totalPages || 1}
            </span>

            <button
              onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.totalPages, prev.page + 1) }))}
              disabled={pagination.page >= pagination.totalPages}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Add Item Modal */}
      <AddItemModal
        isOpen={addItemModalOpen}
        onClose={closeAddItemModal}
      />

      {/* Edit Item Modal */}
      {editingItem && (
        <EditItemModal
          isOpen={Boolean(editingItem)}
          item={editingItem}
          onClose={() => setEditingItem(null)}
        />
      )}

      {/* View Item Details Modal */}
      {viewingItem && (
        <ItemDetailsModal
          item={viewingItem}
          onClose={() => setViewingItem(null)}
          onEdit={(itm) => {
            setViewingItem(null);
            setEditingItem(itm);
          }}
        />
      )}

      {/* Delete Item Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingItem)}
        onClose={() => {
          setDeletingItem(null);
          setDeleteError('');
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Inventory Asset"
        message="Are you sure you want to permanently delete this inventory asset? All associated stock transaction history for this item will also be removed."
        itemName={deletingItem ? `${deletingItem.name} [${deletingItem.itemCode}]` : ''}
        loading={deleteLoading}
        error={deleteError}
      />
    </div>
  );
}

