import React, { useState, useEffect } from 'react';
import {
  Boxes,
  Layers,
  CheckCircle,
  AlertTriangle,
  XCircle,
  FolderTree,
  ArrowRight,
  RefreshCw,
  Plus,
  ArrowLeftRight,
  TrendingUp,
  ShieldCheck,
  Building2
} from 'lucide-react';
import { fetchDashboardStats } from '../services/api';
import { useInventory } from '../context/InventoryContext';
import StatCard from '../components/StatCard';
import CategoryPieChart from '../components/CategoryPieChart';
import StockStatusBarChart from '../components/StockStatusBarChart';
import RecentMovementsTable from '../components/RecentMovementsTable';
import LowStockAlerts from '../components/LowStockAlerts';
import Inventory3DScene from '../components/3D/Inventory3DScene';

export default function Dashboard() {
  const { refreshKey, openAddItemModal, openStockModal } = useInventory();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStats();
  }, [refreshKey]);

  const loadStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchDashboardStats();
      if (res.data) {
        setStats(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard statistics:', err);
      setError(err.message || 'Unable to connect to DeptStock backend API.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !stats) {
    return (
      <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
        {/* Loading skeleton */}
        <div className="h-44 rounded-3xl bg-slate-200/60 animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200/60 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 rounded-2xl bg-slate-200/60 animate-pulse" />
          <div className="h-80 rounded-2xl bg-slate-200/60 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="p-8 max-w-lg mx-auto text-center my-16 bg-white rounded-3xl shadow-xl border border-slate-100">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4">
          <XCircle className="w-8 h-8" />
        </div>
        <h2 className="text-lg font-bold text-slate-800">API Connection Issue</h2>
        <p className="text-xs text-slate-500 mt-2">{error}</p>
        <button
          onClick={loadStats}
          className="mt-5 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#4779E8] text-white hover:bg-[#3665D6] shadow-md transition-all inline-flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Retry Connection</span>
        </button>
      </div>
    );
  }

  const summary = stats?.summary || {
    totalItems: 0,
    totalStockQuantity: 0,
    availableStock: 0,
    lowStockItems: 0,
    outOfStockItems: 0,
    inStockItems: 0,
    totalCategories: 0
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-300">
      {/* 3D Welcome Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#182B49] via-[#1E3A8A] to-[#2563EB] text-white p-6 md:p-8 shadow-xl shadow-blue-900/10 border border-blue-800/40">
        {/* Decorative Grid Light Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.12),transparent_60%)] pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Welcome Text & Quick Actions */}
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-medium text-blue-100">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>MCA Academic Case Study No. 43 • DeptStock Live Node</span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
                Department Inventory Management Platform
              </h1>
              <p className="text-xs sm:text-sm text-blue-100/80 mt-2 max-w-xl leading-relaxed">
                Centralized management for departmental hardware, lab instruments, presentation gear, and stock movements with atomic REST audit trails.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={openAddItemModal}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-white text-[#182B49] hover:bg-blue-50 shadow-lg shadow-black/10 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#4779E8]" />
                <span>Register New Item</span>
              </button>

              <button
                onClick={() => openStockModal(null, 'IN')}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-blue-500/30 hover:bg-blue-500/40 text-white border border-white/20 backdrop-blur-md transition-all cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span>Record Stock Movement</span>
              </button>

              <button
                onClick={loadStats}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                title="Refresh stats"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 3D Interactive Warehouse Illustration */}
          <div className="lg:col-span-5 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 shadow-inner overflow-hidden">
            <Inventory3DScene />
          </div>
        </div>
      </section>

      {/* Dynamic Statistics Metrics Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <StatCard
          title="Total Items"
          value={summary.totalItems}
          icon={Boxes}
          color="blue"
          subtitle="Cataloged assets"
        />

        <StatCard
          title="Total Stock"
          value={summary.totalStockQuantity}
          icon={TrendingUp}
          color="purple"
          subtitle="Aggregate units"
        />

        <StatCard
          title="Available Stock"
          value={summary.availableStock}
          icon={CheckCircle}
          color="green"
          subtitle="Ready for dispatch"
        />

        <StatCard
          title="Low-Stock Items"
          value={summary.lowStockItems}
          icon={AlertTriangle}
          color="orange"
          subtitle="Needs restock"
          alert={summary.lowStockItems > 0}
        />

        <StatCard
          title="Out of Stock"
          value={summary.outOfStockItems}
          icon={XCircle}
          color="red"
          subtitle="Zero quantity"
          alert={summary.outOfStockItems > 0}
        />

        <StatCard
          title="Categories"
          value={summary.totalCategories}
          icon={FolderTree}
          color="navy"
          subtitle="Active groupings"
        />
      </section>

      {/* Analytics Charts Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Distribution Donut Chart */}
        <div className="lg:col-span-6 p-5 sm:p-6 rounded-2xl glass-card neu-flat border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-[#182B49]">Inventory Distribution by Category</h2>
              <p className="text-xs text-slate-400">Share of departmental items across categories</p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#4779E8]">
              Dynamic
            </span>
          </div>

          <div className="pt-2">
            <CategoryPieChart data={stats.categoryDistribution} />
          </div>
        </div>

        {/* Stock Status Distribution Bar Chart */}
        <div className="lg:col-span-6 p-5 sm:p-6 rounded-2xl glass-card neu-flat border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-[#182B49]">Stock Availability Status Breakdown</h2>
              <p className="text-xs text-slate-400">Health of inventory against minimum thresholds</p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              Live Thresholds
            </span>
          </div>

          <div className="pt-2">
            <StockStatusBarChart data={stats.stockStatusDistribution} />
          </div>
        </div>
      </section>

      {/* Operational Feeds: Recent Movements & Low-Stock Alerts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Stock Movements Feed */}
        <div className="lg:col-span-8 p-5 sm:p-6 rounded-2xl glass-card neu-flat border border-slate-100">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#182B49]">Recent Stock Movements & Transactions</h2>
              <p className="text-xs text-slate-400">Atomic audit trail of incoming and outgoing inventory</p>
            </div>
            <button
              onClick={() => openStockModal(null, 'IN')}
              className="text-xs font-semibold text-[#4779E8] hover:text-[#3665D6] flex items-center gap-1 cursor-pointer"
            >
              <span>+ Record Movement</span>
            </button>
          </div>

          <RecentMovementsTable movements={stats.recentMovements} />
        </div>

        {/* Low-Stock Alerts Card */}
        <div className="lg:col-span-4 p-5 sm:p-6 rounded-2xl glass-card neu-flat border border-slate-100 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <div>
                <h2 className="text-sm font-bold text-[#182B49]">Low-Stock Alerts</h2>
                <p className="text-xs text-slate-400">Items requiring immediate procurement</p>
              </div>
              {summary.lowStockItems > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 animate-pulse">
                  {summary.lowStockItems} alerts
                </span>
              )}
            </div>

            <LowStockAlerts alerts={stats.lowStockAlerts} />
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400 text-center">
            Automatic warnings trigger when Quantity ≤ Threshold
          </div>
        </div>
      </section>
    </div>
  );
}

