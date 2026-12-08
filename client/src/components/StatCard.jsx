import React from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ title, value, icon: Icon, color = 'blue', subtitle, alert = false, onClick }) {
  const colorStyles = {
    blue: {
      bg: 'bg-blue-50/80',
      text: 'text-[#4779E8]',
      border: 'border-blue-100',
      glow: 'shadow-blue-500/10'
    },
    green: {
      bg: 'bg-emerald-50/80',
      text: 'text-[#20B486]',
      border: 'border-emerald-100',
      glow: 'shadow-emerald-500/10'
    },
    orange: {
      bg: 'bg-amber-50/80',
      text: 'text-[#F59E0B]',
      border: 'border-amber-100',
      glow: 'shadow-amber-500/10'
    },
    red: {
      bg: 'bg-rose-50/80',
      text: 'text-[#EF4444]',
      border: 'border-rose-100',
      glow: 'shadow-rose-500/10'
    },
    purple: {
      bg: 'bg-indigo-50/80',
      text: 'text-indigo-600',
      border: 'border-indigo-100',
      glow: 'shadow-indigo-500/10'
    },
    navy: {
      bg: 'bg-slate-100/80',
      text: 'text-[#182B49]',
      border: 'border-slate-200',
      glow: 'shadow-slate-500/10'
    }
  };

  const style = colorStyles[color] || colorStyles.blue;

  return (
    <motion.div
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      onClick={onClick}
      className={`relative p-5 rounded-2xl glass-card neu-flat border ${style.border} ${style.glow} flex flex-col justify-between transition-all ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {title}
          </p>
          <h3 className="text-2xl lg:text-3xl font-extrabold text-[#182B49] mt-1.5 tracking-tight">
            {value !== undefined ? value.toLocaleString() : '0'}
          </h3>
        </div>

        <div className={`w-11 h-11 rounded-xl ${style.bg} ${style.text} flex items-center justify-center shrink-0 border border-white/60 shadow-xs`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {subtitle && (
        <div className="mt-3 pt-2.5 border-t border-slate-100/80 flex items-center justify-between text-xs text-slate-500">
          <span className="truncate">{subtitle}</span>
          {alert && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700 animate-pulse">
              Attention
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
}

