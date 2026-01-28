
import React, { useState, useEffect } from 'react';
import { ProductionItem } from '../types';

interface ProductionTableProps {
  data: ProductionItem[];
  initialSearch?: string;
}

const ProductionTable: React.FC<ProductionTableProps> = ({ data, initialSearch }) => {
  const [searchTerm, setSearchTerm] = useState(initialSearch || '');

  useEffect(() => {
    if (initialSearch !== undefined) {
      setSearchTerm(initialSearch);
    }
  }, [initialSearch]);

  const filteredData = data.filter(item => 
    item.woNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.modelType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.beisPo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.color.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.size.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.uliPo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatLongDate = (dateStr: string) => {
    if (!dateStr || dateStr === 'N/A') return "N/A";
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    try {
      const date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      return date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (e) {
      return dateStr;
    }
  };

  const getStatusBadge = (item: ProductionItem) => {
    if (item.remainingQty <= 0) {
      return (
        <span className="px-6 py-2 bg-emerald-50 text-emerald-600 rounded-2xl text-[13px] font-black uppercase tracking-widest border-2 border-emerald-100 shadow-sm inline-flex items-center gap-2 whitespace-nowrap">
          FINISHED 👜
        </span>
      );
    }

    if (item.producedQty > 0) {
      return (
        <span className="px-6 py-2 bg-pink-50 text-[#ff8fa3] rounded-2xl text-[13px] font-black uppercase tracking-widest border-2 border-pink-100 flex items-center justify-center gap-2 shadow-sm whitespace-nowrap">
          <span className="w-2.5 h-2.5 bg-[#ff8fa3] rounded-full animate-pulse shadow-[0_0_8px_#ff8fa3]"></span>
          ON PRODUCING 🎒
        </span>
      );
    }

    if (item.productionDate && item.productionDate !== 'N/A') {
      const planDate = formatLongDate(item.productionDate);
      return (
        <span className="px-6 py-2 bg-blue-50/60 text-blue-600/80 rounded-2xl text-[13px] font-black uppercase tracking-widest border-2 border-blue-100/40 flex items-center justify-center gap-2 shadow-sm whitespace-nowrap">
          PLAN ON {planDate} <span className="text-blue-500 text-lg">📋</span>
        </span>
      );
    }

    return (
      <span className="px-6 py-2 bg-slate-50 text-slate-400 rounded-2xl text-[13px] font-black uppercase tracking-widest border-2 border-slate-100 flex items-center justify-center gap-2 shadow-sm whitespace-nowrap">
        PENDING 📦
      </span>
    );
  };

  return (
    <div className="bg-white rounded-[3rem] border border-pink-50 shadow-2xl shadow-pink-100/20 overflow-hidden animate-fadeIn w-full">
      <div className="p-10 border-b border-pink-50 bg-white/50 flex flex-col xl:flex-row justify-between items-center gap-10">
        <div className="relative w-full xl:w-1/2">
          <input 
            type="text" 
            placeholder="Search suitcases, batches, models..."
            className="w-full pl-16 pr-10 py-5 bg-pink-50/30 border-2 border-pink-100 rounded-[2rem] text-xl font-black text-slate-800 placeholder:text-pink-300 focus:outline-none focus:ring-8 focus:ring-pink-100 transition-all shadow-inner"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <span className="absolute left-6 top-4 text-3xl">🔍</span>
          {searchTerm && (
            <button 
              onClick={() => setSearchTerm('')}
              className="absolute right-8 top-5 text-pink-300 hover:text-pink-500 font-black text-xs tracking-widest"
            >
              CLEAR
            </button>
          )}
        </div>
        <div className="text-[14px] text-pink-500 font-black bg-white px-8 py-4 rounded-2xl border-2 border-pink-100 uppercase tracking-[0.3em] whitespace-nowrap shadow-md">
          {filteredData.length} BATCHES LIVE 💼
        </div>
      </div>

      <div className="overflow-x-auto custom-scrollbar w-full">
        <table className="w-full text-left border-collapse min-w-max">
          <thead>
            <tr className="bg-[#2d1b2e] text-pink-100 uppercase text-[12px] tracking-[0.4em] font-black">
              <th className="px-10 py-8">Status 🧳</th>
              <th className="px-10 py-8">PO Details 📄</th>
              <th className="px-10 py-8">Work Order 🚀</th>
              <th className="px-10 py-8">Product Model 👜</th>
              <th className="px-10 py-8 text-right">Target</th>
              <th className="px-10 py-8 text-right">Produced</th>
              <th className="px-10 py-8 text-right">Remaining</th>
              <th className="px-10 py-8 text-center">Line</th>
              <th className="px-10 py-8">Progress Status</th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-pink-50/50">
            {filteredData.map((row, i) => {
              const progress = (row.orderQty || 0) > 0 ? (row.producedQty / row.orderQty) * 100 : 0;
              const activeLine = row.extractedLine && row.extractedLine !== 'N/A' ? row.extractedLine.toUpperCase() : '';
              
              return (
                <tr key={i} className="hover:bg-pink-50/20 transition-all group cursor-default">
                  <td className="px-10 py-8 align-middle">
                    {getStatusBadge(row)}
                  </td>
                  <td className="px-10 py-8 align-middle whitespace-nowrap">
                    <div className="text-2xl font-black text-slate-800 tracking-tighter leading-tight">{(row.beisPo || '-').toUpperCase()}</div>
                    <div className="text-[11px] text-pink-400 font-black uppercase tracking-[0.2em] leading-none mt-2">{(row.uliPo || '-').toUpperCase()}</div>
                  </td>
                  <td className="px-10 py-8 align-middle whitespace-nowrap">
                    <span className="px-6 py-3 bg-gradient-to-r from-[#ffafbd] to-[#ffc3a0] text-white rounded-2xl font-mono text-lg font-black shadow-md ring-4 ring-white">
                      {row.woNumber}
                    </span>
                  </td>
                  <td className="px-10 py-8 align-middle min-w-[350px]">
                    <div className="text-2xl font-black text-slate-800 flex items-center gap-3">
                      <span className="text-3xl filter grayscale-[0.5]">👜</span> {row.modelType}
                    </div>
                    <div className="text-[13px] text-slate-400 font-black uppercase tracking-[0.2em] mt-3">
                      {row.color} <span className="mx-2 text-pink-200">|</span> {row.size}
                    </div>
                  </td>
                  <td className="px-10 py-8 text-right align-middle font-black text-slate-800 text-3xl whitespace-nowrap">
                    {row.orderQty.toLocaleString()}
                  </td>
                  <td className="px-10 py-8 text-right align-middle text-indigo-500 font-black text-3xl whitespace-nowrap">
                    {row.producedQty.toLocaleString()}
                  </td>
                  <td className={`px-10 py-8 text-right align-middle font-black text-3xl whitespace-nowrap ${row.remainingQty <= 0 ? 'text-emerald-500' : 'text-amber-500'}`}>
                    {row.remainingQty.toLocaleString()}
                  </td>
                  <td className="px-10 py-8 align-middle text-center whitespace-nowrap">
                    {activeLine ? (
                      <div className="inline-flex items-center justify-center px-6 py-3 rounded-2xl border-4 border-pink-100 text-[#ff8fa3] font-black text-lg bg-pink-50 shadow-sm">
                        {activeLine}
                      </div>
                    ) : (
                      <span className="text-slate-300 font-black text-3xl">-</span>
                    )}
                  </td>
                  <td className="px-10 py-8 align-middle min-w-[280px]">
                    <div className="w-full bg-pink-50 rounded-full h-4 shadow-inner p-1 overflow-hidden ring-1 ring-pink-100">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ease-out ${progress >= 100 ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.4)]' : 'bg-gradient-to-r from-[#ff8fa3] to-[#ffb347]'}`} 
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      ></div>
                    </div>
                    <div className={`text-[12px] font-black tracking-[0.3em] uppercase mt-3 ${progress >= 100 ? 'text-emerald-500' : 'text-[#ff8fa3]'}`}>
                      {progress.toFixed(1)}% QUOTA
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductionTable;
