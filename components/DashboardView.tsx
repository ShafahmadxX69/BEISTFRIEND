
import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  Cell, PieChart, Pie, LabelList, ComposedChart, Line, Area 
} from 'recharts';
import { ProductionItem, DashboardStats } from '../types';

interface DashboardViewProps {
  data: ProductionItem[];
  stats: DashboardStats;
  onVariantClick?: (filter: string) => void;
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const isDailyChart = !!data.fullDate;
    
    if (isDailyChart) {
      return (
        <div className="bg-white/98 backdrop-blur-md p-6 rounded-[2rem] border-4 border-pink-100 shadow-2xl min-w-[280px]">
          <p className="text-[10px] font-black text-pink-500 uppercase tracking-[0.3em] mb-3 border-b-2 border-pink-50 pb-2">{data.fullDate}</p>
          <div className="space-y-2">
            <p className="text-xl font-black text-slate-800">Total Produced: {data.produced.toLocaleString()} PCS</p>
            <p className="text-sm font-bold text-slate-400">Target Volume: {data.target.toLocaleString()} PCS</p>
            <p className="text-base font-bold text-purple-500">Day Efficiency: {data.yield.toFixed(1)}%</p>
          </div>
        </div>
      );
    }

    return (
      <div className="bg-white/98 backdrop-blur-md p-6 rounded-[2rem] border-4 border-pink-100 shadow-2xl min-w-[320px] animate-scaleUp">
        <p className="text-[11px] font-black text-pink-500 uppercase tracking-[0.3em] mb-4">Batch Breakdown</p>
        <p className="text-xl font-black text-slate-800 mb-6">{data.displayLabel}</p>
        
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Produced</span>
              <span className="text-3xl font-black text-purple-600">{(data.produced || 0).toLocaleString()}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest">Remaining</span>
              <span className="text-3xl font-black text-amber-600">{(data.remaining || 0).toLocaleString()}</span>
            </div>
          </div>
          <div className="pt-4 border-t-2 border-pink-100 flex justify-between items-center">
            <span className="text-xs font-black text-slate-400 uppercase">Batch Quota</span>
            <span className="text-xl font-black text-slate-900">{(data.total || 0).toLocaleString()} PCS</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const DashboardView: React.FC<DashboardViewProps> = ({ data, stats, onVariantClick }) => {
  // 1. Production Summary grouped by Sales Order (BEIS PO)
  const poSummaryData = useMemo(() => {
    const poMap = new Map<string, { produced: number; remaining: number; total: number; beisPo: string }>();
    
    data.forEach(item => {
      const poKey = item.beisPo || 'N/A';
      const existing = poMap.get(poKey) || { produced: 0, remaining: 0, total: 0, beisPo: poKey };
      poMap.set(poKey, {
        produced: existing.produced + (item.producedQty || 0),
        remaining: existing.remaining + (item.remainingQty || 0),
        total: existing.total + (item.orderQty || 0),
        beisPo: poKey
      });
    });

    return Array.from(poMap.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 10)
      .map(item => ({
        ...item,
        displayLabel: item.beisPo,
        percentage: item.total > 0 ? Math.round((item.produced / item.total) * 100) : 0
      }));
  }, [data]);

  // 2. DAILY PERFORMANCE: Aggregated from dailyProduction logs
  const dailyPerformanceData = useMemo(() => {
    const dayMap = new Map<string, { produced: number; totalCapacity: number; count: number }>();
    
    data.forEach(item => {
      if (!item.dailyProduction) return;
      item.dailyProduction.forEach(log => {
        if (!log.date || log.date === 'N/A') return;
        const dateKey = log.date;
        const existing = dayMap.get(dateKey) || { produced: 0, totalCapacity: 0, count: 0 };
        
        dayMap.set(dateKey, {
          produced: existing.produced + (log.qty || 0),
          totalCapacity: existing.totalCapacity + (item.orderQty || 0),
          count: existing.count + 1
        });
      });
    });

    return Array.from(dayMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, vals]) => {
        const yieldVal = vals.totalCapacity > 0 ? (vals.produced / vals.totalCapacity) * 100 : 0;
        return {
          date: date.split('-').slice(1).join('/'), 
          fullDate: date,
          produced: vals.produced,
          yield: yieldVal,
          target: vals.totalCapacity, 
          forecast: vals.totalCapacity * 0.95, 
          upper: vals.totalCapacity * 1.1,
          lower: vals.totalCapacity * 0.8,
          count: vals.count
        };
      });
  }, [data]);

  const globalPieData = [
    { name: 'Produced', value: stats.totalProduced, color: '#8b5cf6' }, // Purple
    { name: 'Remaining', value: stats.totalRemaining, color: '#f59e0b' } // Amber
  ];

  return (
    <div className="space-y-12 animate-fadeIn pb-20">
      {/* Top Level KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Total Volume', value: stats.totalOrder, color: 'from-[#ffafbd] to-[#ffc3a0]', icon: '🧳', unit: 'PCS' },
          { label: 'Total Produced', value: stats.totalProduced, color: 'from-[#8b5cf6] to-[#d8b4fe]', icon: '👜', unit: 'PCS' },
          { label: 'Backlog Quota', value: stats.totalRemaining, color: 'from-[#fccb90] to-[#d57eeb]', icon: '🎒', unit: 'PCS' },
          { label: 'Global Yield', value: stats.completionRate.toFixed(1), color: 'from-[#2d1b2e] to-[#4a2c4d]', icon: '📈', unit: '%' },
        ].map((card, i) => (
          <div key={i} className="bg-white p-10 rounded-[3rem] border border-pink-50 shadow-sm hover:shadow-xl transition-all group overflow-hidden relative">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-pink-50/60 rounded-full group-hover:scale-150 transition-transform duration-700"></div>
            <div className="flex justify-between items-start mb-10 relative z-10">
              <span className="text-6xl filter drop-shadow-md group-hover:scale-110 transition-transform duration-500">{card.icon}</span>
              <div className={`px-5 py-2 bg-gradient-to-r ${card.color} text-white text-[10px] font-black rounded-full uppercase tracking-widest shadow-lg ring-2 ring-white`}>Real-Time</div>
            </div>
            <p className="text-[10px] text-pink-400 font-black tracking-[0.4em] uppercase mb-4 relative z-10">{card.label}</p>
            <div className="flex items-baseline gap-4 relative z-10">
               <h3 className="text-5xl font-black text-slate-800 tracking-tighter">{card.value.toLocaleString()}</h3>
               <span className="text-lg font-bold text-slate-400">{card.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* DETAILED PERFORMANCE SUMMARY */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 bg-white p-10 rounded-[4rem] border border-pink-50 shadow-sm flex flex-col">
          <div className="flex justify-between items-start mb-14">
            <div>
              <h3 className="text-4xl font-black text-slate-800 tracking-tight">Production Summary 👜</h3>
              <p className="text-lg text-slate-400 font-bold mt-3 uppercase tracking-[0.3em]">Detailed Performance (BEIS PO)</p>
            </div>
            <div className="flex gap-10">
               <div className="flex items-center gap-4">
                 <div className="w-5 h-5 bg-purple-500 rounded-md"></div>
                 <span className="text-[10px] font-black text-slate-600 uppercase">Produced</span>
               </div>
               <div className="flex items-center gap-4">
                 <div className="w-5 h-5 bg-amber-400 rounded-md"></div>
                 <span className="text-[10px] font-black text-slate-600 uppercase">Remaining</span>
               </div>
            </div>
          </div>
          <div className="flex-1 min-h-[450px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={poSummaryData} layout="vertical" margin={{ left: 40, right: 100 }} onClick={(e) => e?.activePayload && onVariantClick?.(e.activePayload[0].payload.beisPo)}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#fff2f4" />
                <XAxis type="number" hide />
                <YAxis dataKey="displayLabel" type="category" axisLine={false} tickLine={false} style={{ fontSize: '13px', fontWeight: 900, fill: '#475569' }} width={220} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(139,92,246,0.06)' }} />
                <Bar dataKey="produced" stackId="a" fill="#8b5cf6" barSize={35} cursor="pointer" />
                <Bar dataKey="remaining" stackId="a" fill="#f59e0b" radius={[0, 10, 10, 0]} barSize={35} cursor="pointer">
                  <LabelList dataKey="percentage" position="right" formatter={(val: number) => `${val}%`} style={{ fontSize: '16px', fontWeight: 900, fill: '#8b5cf6' }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-10 rounded-[4rem] border border-pink-50 shadow-sm flex flex-col items-center">
          <h3 className="text-3xl font-black text-slate-800 mb-2 text-center">Global Yield 🎒</h3>
          <p className="text-[14px] text-slate-400 font-bold uppercase tracking-[0.3em] mb-12 text-center">Efficiency Quota</p>
          
          <div className="relative w-full aspect-square max-w-[320px] mb-12">
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
               <span className="text-6xl font-black text-slate-800 tracking-tighter">{stats.completionRate.toFixed(0)}%</span>
               <span className="text-base font-black text-purple-500 uppercase tracking-[0.3em] mt-4">Yield</span>
            </div>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={globalPieData} cx="50%" cy="50%" innerRadius={90} outerRadius={130} paddingAngle={15} dataKey="value" stroke="none">
                  {globalPieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* DAILY PERFORMANCE SECTION WITH MAINTENANCE OVERLAY */}
      <div className="relative bg-white p-12 rounded-[4rem] border border-pink-50 shadow-2xl overflow-hidden">
        {/* Maintenance Overlay */}
        <div className="absolute inset-0 z-10 backdrop-blur-xl bg-white/30 flex items-center justify-center pointer-events-none border-[12px] border-white rounded-[4rem]">
           <span className="text-[12rem] font-black text-slate-900/10 tracking-tighter select-none rotate-[-10deg]">MAINTENANCE</span>
           <div className="absolute inset-0 flex items-center justify-center">
             <div className="bg-slate-900/90 text-white px-20 py-10 rounded-full shadow-2xl border-4 border-white/20 pointer-events-auto">
                <span className="text-5xl font-black tracking-[0.5em] uppercase">Maintenance Mode</span>
             </div>
           </div>
        </div>

        <div className="flex flex-col xl:flex-row justify-between gap-12 mb-16 border-b-2 border-pink-50 border-dashed pb-12">
          {/* Production Output Volume Card */}
          <div className="flex-1 xl:border-r border-pink-100 pr-12 last:border-0">
             <div className="flex items-center justify-between mb-4">
                <p className="text-2xl font-black text-slate-800 tracking-tight">Production Output Volume</p>
                <div className="flex items-center gap-2 font-black text-emerald-500">
                   <span className="text-xl">▲</span>
                   <span className="text-lg">31%</span>
                </div>
             </div>
             <div className="flex gap-12 mt-8">
                <div className="flex-1 bg-pink-50/40 p-6 rounded-[2.5rem] border border-pink-100/50 shadow-inner transition-transform hover:scale-[1.02]">
                   <p className="text-[11px] text-slate-400 font-black uppercase tracking-widest mb-2">Current Day</p>
                   <p className="text-4xl font-black text-slate-800">203 PCS</p>
                </div>
                <div className="flex-1 bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100 shadow-inner transition-transform hover:scale-[1.02]">
                   <p className="text-[11px] text-slate-400 font-black uppercase tracking-widest mb-2">Last Day</p>
                   <p className="text-4xl font-black text-slate-800">155 PCS</p>
                </div>
             </div>
          </div>

          {/* Efficiency Quota Performance */}
          <div className="flex-1 pr-12 last:border-0">
             <div className="flex items-center justify-between mb-4">
                <p className="text-2xl font-black text-slate-800 tracking-tight">Efficiency Quota Performance</p>
                <div className="flex items-center gap-2 font-black text-emerald-500">
                   <span className="text-xl">▲</span>
                   <span className="text-lg">04%</span>
                </div>
             </div>
             <div className="flex gap-12 mt-8">
                <div className="flex-1 bg-purple-50/30 p-6 rounded-[2.5rem] border border-purple-100/50 shadow-inner transition-transform hover:scale-[1.02]">
                   <p className="text-[11px] text-slate-400 font-black uppercase tracking-widest mb-2">Current Yield</p>
                   <p className="text-4xl font-black text-purple-600">10.8 %</p>
                </div>
                <div className="flex-1 bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100 shadow-inner transition-transform hover:scale-[1.02]">
                   <p className="text-[11px] text-slate-400 font-black uppercase tracking-widest mb-2">Target Yield</p>
                   <p className="text-4xl font-black text-slate-500">95.0 %</p>
                </div>
             </div>
          </div>
        </div>

        {/* Daily Production Line Chart */}
        <div className="mt-8">
          <h4 className="text-2xl font-black text-slate-800 mb-12 flex items-center gap-6">
             <span className="w-12 h-2 bg-pink-500 rounded-full"></span>
             Daily Production Output Performance (PCS)
          </h4>
          <div className="h-[450px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={dailyPerformanceData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} style={{ fontSize: '11px', fontWeight: 900, fill: '#64748b' }} />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  style={{ fontSize: '11px', fontWeight: 900, fill: '#64748b' }}
                  domain={[0, 1400]}
                  ticks={[0, 350, 700, 1050, 1400]}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#ff8fa3', strokeWidth: 3, strokeDasharray: '4 4' }} />
                
                {/* Visual Capacity Area */}
                <Area 
                  type="monotone" 
                  dataKey="upper" 
                  stroke="none" 
                  fill="#ffb347" 
                  fillOpacity={0.15} 
                  baseLine={(data:any) => data.lower}
                />
                
                {/* Daily Output Volume */}
                <Line 
                  type="monotone" 
                  dataKey="produced" 
                  stroke="#2d1b2e" 
                  strokeWidth={6} 
                  dot={{ r: 8, fill: '#2d1b2e', strokeWidth: 4, stroke: '#fff' }}
                  activeDot={{ r: 10, strokeWidth: 0, fill: '#ff8fa3' }}
                  name="Actual Produced"
                />

                {/* Target Forecast Line */}
                <Line 
                  type="monotone" 
                  dataKey="forecast" 
                  stroke="#ff8fa3" 
                  strokeWidth={4} 
                  strokeDasharray="12 12" 
                  dot={false}
                  name="Target Capacity"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          
          <div className="flex flex-wrap justify-center gap-16 mt-16 bg-slate-50 p-8 rounded-[3.5rem] border border-slate-200 shadow-inner">
             <div className="flex items-center gap-5">
                <div className="w-8 h-8 bg-[#2d1b2e] rounded-full border-4 border-white shadow-md"></div>
                <span className="text-[12px] font-black text-slate-800 uppercase tracking-[0.2em]">Daily Volume (PCS)</span>
             </div>
             <div className="flex items-center gap-5">
                <div className="w-12 h-2.5 bg-[#ffb347]/30 rounded-full"></div>
                <span className="text-[12px] font-black text-slate-800 uppercase tracking-[0.2em]">Capacity Confidence Area</span>
             </div>
             <div className="flex items-center gap-5">
                <div className="w-12 h-1.5 border-t-4 border-dashed border-[#ff8fa3]"></div>
                <span className="text-[12px] font-black text-slate-800 uppercase tracking-[0.2em]">Target Quota (Forecast)</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
