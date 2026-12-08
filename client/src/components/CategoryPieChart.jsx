import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const PALETTE = ['#4779E8', '#20B486', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#64748B'];

export default function CategoryPieChart({ data = [] }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-slate-400 text-sm">
        No category distribution data available
      </div>
    );
  }

  const chartData = data.map((item, idx) => ({
    name: item.name || 'Uncategorized',
    value: item.itemCount || 0,
    totalStock: item.totalStock || 0,
    color: PALETTE[idx % PALETTE.length]
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-white/95 backdrop-blur-md p-3 rounded-xl border border-slate-200/80 shadow-lg text-xs">
          <p className="font-bold text-[#182B49] text-sm mb-1">{item.name}</p>
          <p className="text-slate-600 flex items-center justify-between gap-4">
            <span>Unique Items:</span>
            <span className="font-semibold text-slate-900">{item.value}</span>
          </p>
          <p className="text-slate-600 flex items-center justify-between gap-4">
            <span>Total Units:</span>
            <span className="font-semibold text-blue-600">{item.totalStock}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="46%"
            innerRadius={60}
            outerRadius={88}
            paddingAngle={4}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} stroke="#FFFFFF" strokeWidth={2} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="bottom"
            height={36}
            iconType="circle"
            formatter={(value) => (
              <span className="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors">
                {value}
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

