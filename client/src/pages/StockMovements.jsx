import React, { useState, useEffect } from 'react';
import {
  ArrowLeftRight,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Filter,
  Calendar,
  User,
  ShieldCheck,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  FileText,
  Clock
} from 'lucide-react';
import { fetchTransactions } from '../services/api';
import { useInventory } from '../context/InventoryContext';
import StockMovementModal from '../components/Modals/StockMovementModal';

export default function StockMovements() {
  const { refreshKey, openStockModal } = useInventory();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });

  // Filters
  const [type, setType] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadTransactions();
  }, [refreshKey, pagination.page, type]);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        type: type !== 'all' ? type : undefined,
        search: search.trim() || undefined
      };
      const res = await fetchTransactions(params);
      if (res.data) {
        setTransactions(res.data);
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
      console.error('Failed to load transaction audit trail', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPagination(prev => ({ ...prev, page: 1 }));
    loadTransactions();
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-300">
      {/* Page Header & Operations Callout */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-[#182B49] tracking-tight">
            Stock Movements & Audit Logs
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Immutable transaction history for all stock in intakes and stock out allocations.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => openStockModal(null, 'IN')}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Stock In (+ Intake)</span>
          </button>

          <button
            onClick={() => openStockModal(null, 'OUT')}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-md shadow-rose-600/20 transition-all cursor-pointer"
          >
            <ArrowDownRight className="w-4 h-4" />
            <span>Stock Out (- Issue)</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl glass-card neu-flat border border-slate-100 flex flex-col md:flex-row gap-3 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by transaction reference code, item name, custodian, or reason..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-[#4779E8] text-xs sm:text-sm bg-slate-50/50 focus:bg-white"
          />
        </form>

        <div className="flex items-center gap-2 w-full md:w-auto">
          {/* Movement Type Filter Tabs */}
          <div className="flex rounded-xl p-1 bg-slate-100 border border-slate-200 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setType('all');
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                type === 'all' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              All Types
            </button>
            <button
              type="button"
              onClick={() => {
                setType('IN');
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                type === 'IN' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-500 hover:text-emerald-700'
              }`}
            >
              Stock In
            </button>
            <button
              type="button"
              onClick={() => {
                setType('OUT');
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                type === 'OUT' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-500 hover:text-rose-700'
              }`}
            >
              Stock Out
            </button>
          </div>

          <button
            onClick={loadTransactions}
            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors"
            title="Refresh logs"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Transaction History Table */}
      <div className="rounded-2xl glass-card neu-flat border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-[#4779E8] animate-spin mx-auto" />
            <p className="text-xs text-slate-500 font-medium">Fetching transaction audit logs from MongoDB...</p>
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-12 text-center max-w-sm mx-auto space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center mx-auto">
              <ArrowLeftRight className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">No Transactions Found</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              No stock movements matched your filter or search criteria.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm">
              <thead className="bg-slate-50/80 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-4">Ref Code & Date</th>
                  <th className="py-3.5 px-3">Type</th>
                  <th className="py-3.5 px-3">Item Name & Tag</th>
                  <th className="py-3.5 px-3 text-right">Movement</th>
                  <th className="py-3.5 px-3 text-center">Stock Audit</th>
                  <th className="py-3.5 px-3">Purpose / Reason</th>
                  <th className="py-3.5 px-4 text-right">Authorized By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((txn) => {
                  const isIn = txn.type === 'IN';
                  return (
                    <tr key={txn._id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Ref Code & Date */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-mono font-bold text-slate-800 text-xs">
                          {txn.referenceNumber}
                        </div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" />
                          <span>{new Date(txn.timestamp).toLocaleString()}</span>
                        </div>
                      </td>

                      {/* Type Badge */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                            isIn
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                              : 'bg-rose-50 text-rose-700 border border-rose-200/60'
                          }`}
                        >
                          {isIn ? (
                            <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <ArrowDownRight className="w-3.5 h-3.5 text-rose-600" />
                          )}
                          {isIn ? 'Stock In' : 'Stock Out'}
                        </span>
                      </td>

                      {/* Item Details */}
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800 text-xs md:text-sm truncate max-w-[200px]">
                          {txn.item?.name || 'Item Removed'}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {txn.item?.itemCode || 'N/A'} • {txn.department || txn.item?.department || 'Dept'}
                        </div>
                      </td>

                      {/* Movement Quantity */}
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <span className={`font-mono font-black text-sm ${isIn ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {isIn ? `+${txn.quantity}` : `-${txn.quantity}`}
                        </span>
                        <span className="text-[10px] text-slate-400 ml-1">
                          {txn.item?.unit || 'units'}
                        </span>
                      </td>

                      {/* Before / After Audit */}
                      <td className="py-3 px-3 text-center whitespace-nowrap font-mono text-xs">
                        <span className="text-slate-400">{txn.previousQuantity}</span>
                        <span className="text-slate-300 mx-1.5">→</span>
                        <span className="font-bold text-slate-800">{txn.newQuantity}</span>
                      </td>

                      {/* Reason & Notes */}
                      <td className="py-3 px-3 text-xs">
                        <div className="font-medium text-slate-700 truncate max-w-[240px]" title={txn.reason}>
                          {txn.reason}
                        </div>
                        {txn.notes && (
                          <div className="text-[10px] text-slate-400 truncate max-w-[240px] italic">
                            {txn.notes}
                          </div>
                        )}
                      </td>

                      {/* Performed By */}
                      <td className="py-3 px-4 text-right whitespace-nowrap text-xs">
                        <div className="font-medium text-slate-700">
                          {txn.performedBy || 'Admin'}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Department Custodian
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Showing <span className="font-semibold text-slate-800">{transactions.length}</span> of{' '}
            <span className="font-semibold text-slate-800">{pagination.total}</span> audit records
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
    </div>
  );
}

