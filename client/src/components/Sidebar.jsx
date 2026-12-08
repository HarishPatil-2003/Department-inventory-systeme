import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Boxes,
  FolderTree,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Building2,
  PackageCheck,
  ShieldAlert
} from 'lucide-react';

export default function Sidebar({ mobileOpen, setMobileOpen }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    {
      to: '/',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      to: '/inventory',
      label: 'Inventory Items',
      icon: Boxes,
      badge: null
    },
    {
      to: '/categories',
      label: 'Categories',
      icon: FolderTree,
      badge: null
    },
    {
      to: '/stock',
      label: 'Stock Movements',
      icon: ArrowLeftRight,
      badge: 'Audit'
    }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main Sidebar Panel */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen transition-all duration-300 ease-in-out flex flex-col glass-nav border-r border-slate-200/80 bg-white/80 select-none
          ${isCollapsed ? 'w-[74px]' : 'w-[236px]'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center px-4 border-b border-slate-100 justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#4779E8] to-[#3665D6] flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
              <PackageCheck className="w-5 h-5" />
            </div>
            {!isCollapsed && (
              <div className="flex flex-col overflow-hidden">
                <span className="font-bold text-base text-[#182B49] tracking-tight leading-none">
                  Dept<span className="text-[#4779E8]">Stock</span>
                </span>
                <span className="text-[10px] text-slate-400 font-medium tracking-wide mt-1 truncate">
                  MCA Case Study #43
                </span>
              </div>
            )}
          </div>

          {/* Desktop Toggle Button */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex w-7 h-7 rounded-lg items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 py-5 px-3 space-y-1.5 overflow-y-auto">
          <div className={`px-2 mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 ${isCollapsed ? 'hidden' : 'block'}`}>
            Operations
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `
                  group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                  ${isActive
                    ? 'bg-[#4779E8] text-white shadow-md shadow-blue-500/25 font-semibold'
                    : 'text-slate-600 hover:text-[#182B49] hover:bg-slate-100/80'}
                  ${isCollapsed ? 'justify-center px-0' : ''}
                `}
              >
                {({ isActive }) => (
                  <>
                    <Icon className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-105 ${isActive ? 'text-white' : 'text-slate-500 group-hover:text-[#4779E8]'}`} />
                    {!isCollapsed && (
                      <span className="truncate flex-1">{item.label}</span>
                    )}
                    {!isCollapsed && item.badge && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-semibold tracking-wider uppercase ${isActive ? 'bg-white/20 text-white' : 'bg-blue-50 text-blue-600'}`}>
                        {item.badge}
                      </span>
                    )}

                    {/* Collapsed Tooltip */}
                    {isCollapsed && (
                      <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-[#182B49] text-white text-xs rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50">
                        {item.label}
                      </div>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Department Info Footer */}
        <div className="p-3 border-t border-slate-100">
          {!isCollapsed ? (
            <div className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/60 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                <Building2 className="w-4 h-4" />
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-slate-800 truncate">Central MCA Store</p>
                <p className="text-[10px] text-slate-400 truncate">Academic Node 2026</p>
              </div>
            </div>
          ) : (
            <div className="flex justify-center py-2" title="Central MCA Department Store">
              <Building2 className="w-5 h-5 text-slate-400" />
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

