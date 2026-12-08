import React from 'react';
import { Menu, Plus, ArrowLeftRight, Database, Bell } from 'lucide-react';
import { useInventory } from '../context/InventoryContext';

export default function Navbar({ setMobileOpen, pageTitle = 'Dashboard' }) {
  const { openAddItemModal, openStockModal } = useInventory();

  return (
    <header className="sticky top-0 z-30 h-16 glass-nav bg-white/80 border-b border-slate-200/80 px-4 md:px-8 flex items-center justify-between">
      {/* Left: Mobile Toggle & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileOpen(true)}
          className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <h1 className="text-base md:text-lg font-bold text-[#182B49] tracking-tight">
            {pageTitle}
          </h1>
          <p className="text-[11px] text-slate-400 hidden sm:block">
            Department Inventory & Asset Management
          </p>
        </div>
      </div>

      {/* Right: Live Status & Fast Action Buttons */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* System / Database Connection Status Badge */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/60 text-emerald-700 text-xs font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <Database className="w-3.5 h-3.5" />
          <span>MongoDB Live</span>
        </div>

        {/* Stock Movement Action Button */}
        <button
          onClick={() => openStockModal(null, 'IN')}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 neu-button transition-all cursor-pointer"
        >
          <ArrowLeftRight className="w-4 h-4 text-[#4779E8]" />
          <span className="hidden sm:inline">Stock In / Out</span>
          <span className="sm:hidden">Stock</span>
        </button>

        {/* Add Inventory Item Button */}
        <button
          onClick={openAddItemModal}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#4779E8] hover:bg-[#3665D6] shadow-md shadow-blue-500/25 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Item</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>
    </header>
  );
}

