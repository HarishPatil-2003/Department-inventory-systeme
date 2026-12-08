import React, { useState, useEffect } from 'react';
import {
  FolderTree,
  Plus,
  Edit2,
  Trash2,
  Boxes,
  Calendar,
  AlertCircle,
  Search,
  RefreshCw,
  FolderLock
} from 'lucide-react';
import { fetchCategories, deleteCategory } from '../services/api';
import { useInventory } from '../context/InventoryContext';
import CategoryModal from '../components/Modals/CategoryModal';
import DeleteConfirmModal from '../components/Modals/DeleteConfirmModal';

export default function Categories() {
  const { refreshKey, triggerRefresh, showToast } = useInventory();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deletingCategory, setDeletingCategory] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    loadCategories();
  }, [refreshKey]);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await fetchCategories();
      if (res.data) {
        setCategories(res.data);
      }
    } catch (err) {
      console.error('Failed to load categories', err);
      showToast(err.message || 'Failed to fetch categories', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingCategory) return;
    setDeleteLoading(true);
    setDeleteError('');
    try {
      await deleteCategory(deletingCategory._id);
      showToast(`Category "${deletingCategory.name}" removed successfully`, 'success');
      setDeletingCategory(null);
      triggerRefresh();
    } catch (err) {
      // Backend business constraint rule response
      setDeleteError(err.message || 'Cannot delete category');
    } finally {
      setDeleteLoading(false);
    }
  };

  const filteredCategories = categories.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.description && c.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-[#182B49] tracking-tight">
            Inventory Categories
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Classify and organize departmental items. Associated categories cannot be deleted without reassigning items.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingCategory(null);
            setModalOpen(true);
          }}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#4779E8] hover:bg-[#3665D6] shadow-md shadow-blue-500/25 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Category</span>
        </button>
      </div>

      {/* Search Toolbar */}
      <div className="p-4 rounded-2xl glass-card neu-flat border border-slate-100 flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter categories by name or description..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-xs sm:text-sm bg-slate-50/50 focus:bg-white"
          />
        </div>

        <div className="text-xs font-semibold text-slate-500">
          Total: <span className="text-[#182B49] font-bold">{categories.length}</span> categories
        </div>
      </div>

      {/* Category Grid Cards */}
      {loading ? (
        <div className="p-12 text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-[#4779E8] animate-spin mx-auto" />
          <p className="text-xs text-slate-500 font-medium">Loading category clusters...</p>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="p-12 text-center max-w-sm mx-auto space-y-3 glass-card rounded-2xl">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center mx-auto">
            <FolderTree className="w-7 h-7" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">No Categories Found</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            No categories matched your search term or no category has been defined yet.
          </p>
          <button
            onClick={() => {
              setEditingCategory(null);
              setModalOpen(true);
            }}
            className="mt-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#4779E8] hover:bg-[#3665D6] shadow-md transition-all cursor-pointer"
          >
            + Create First Category
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCategories.map((cat) => {
            const hasItems = (cat.itemCount || 0) > 0;
            return (
              <div
                key={cat._id}
                className="p-5 rounded-2xl glass-card neu-flat border border-slate-100 flex flex-col justify-between transition-all hover:shadow-lg hover:border-blue-200 group"
              >
                <div>
                  {/* Category Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#4779E8] shrink-0 group-hover:scale-105 transition-transform">
                      <FolderTree className="w-5 h-5" />
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditingCategory(cat);
                          setModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        title="Edit Category"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => {
                          setDeletingCategory(cat);
                          setDeleteError('');
                        }}
                        className={`p-1.5 rounded-lg transition-colors ${
                          hasItems
                            ? 'text-slate-300 hover:text-amber-600 hover:bg-amber-50'
                            : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                        }`}
                        title={hasItems ? `${cat.itemCount} items attached (Deletion Guard)` : 'Delete Category'}
                      >
                        {hasItems ? <FolderLock className="w-4 h-4" /> : <Trash2 className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div className="mt-3">
                    <h3 className="font-bold text-[#182B49] text-base group-hover:text-[#4779E8] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {cat.description || 'No description provided for this department category.'}
                    </p>
                  </div>
                </div>

                {/* Metrics & Info Footer */}
                <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#182B49] font-mono text-sm">
                      {cat.itemCount || 0}
                    </span>
                    <span className="text-slate-400">
                      {cat.itemCount === 1 ? 'asset' : 'assets'}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="font-bold text-blue-600 font-mono text-sm">
                      {cat.totalQuantity || 0}
                    </span>
                    <span className="text-slate-400">units</span>
                  </div>

                  <span className="text-[10px] text-slate-400 font-mono">
                    {cat.createdAt ? new Date(cat.createdAt).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Category Create / Edit Modal */}
      <CategoryModal
        isOpen={modalOpen}
        category={editingCategory}
        onClose={() => {
          setModalOpen(false);
          setEditingCategory(null);
        }}
      />

      {/* Delete Category Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deletingCategory)}
        onClose={() => {
          setDeletingCategory(null);
          setDeleteError('');
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Category"
        message={
          deletingCategory?.itemCount > 0
            ? `Cannot delete category "${deletingCategory.name}" because it currently holds ${deletingCategory.itemCount} inventory items. Business policy requires reassigning or deleting those items first.`
            : `Are you sure you want to permanently remove category "${deletingCategory?.name}"?`
        }
        itemName={deletingCategory ? `${deletingCategory.name} (${deletingCategory.itemCount || 0} items)` : ''}
        loading={deleteLoading}
        error={deleteError}
      />
    </div>
  );
}

