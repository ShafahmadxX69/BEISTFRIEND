
import React, { useState, useEffect } from 'react';
import { getProductionInsights } from '../services/geminiService';
import { ProductionItem } from '../types';

interface AIInsightsPanelProps {
  data: ProductionItem[];
}

const AIInsightsPanel: React.FC<AIInsightsPanelProps> = ({ data }) => {
  const [insights, setInsights] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const res = await getProductionInsights(data);
      setInsights(res);
    } catch (err) {
      setInsights("Unable to reach the AI advisor at this moment.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generate();
  }, [data]);

  return (
    <div className="bg-white rounded-[5rem] border border-pink-50 shadow-2xl overflow-hidden animate-fadeIn">
      <div className="p-16 bg-gradient-to-br from-[#ffafbd] to-[#ffc3a0] text-white">
        <h3 className="text-6xl font-black flex items-center gap-8 tracking-tighter">
          <span className="text-7xl">✨</span>
          EMILIO'S AI HQ 🧳
        </h3>
        <p className="text-pink-50 text-2xl mt-5 opacity-90 font-bold uppercase tracking-[0.4em]">Smart Manufacturing Intelligence</p>
      </div>
      
      <div className="p-20">
        {loading ? (
          <div className="space-y-12">
            <div className="h-12 bg-pink-50 rounded-[2rem] w-3/4 animate-pulse"></div>
            <div className="h-10 bg-pink-50 rounded-[2rem] w-1/2 animate-pulse"></div>
            <div className="h-[500px] bg-pink-50/50 rounded-[4rem] animate-pulse"></div>
          </div>
        ) : (
          <div className="prose prose-pink max-w-none">
            <div className="flex justify-end mb-12">
               <button onClick={generate} className="text-lg font-black text-pink-500 hover:text-pink-700 flex items-center gap-4 border-4 border-pink-100 px-10 py-5 rounded-full transition-all uppercase tracking-widest shadow-md">
                <span className="text-2xl">🔄</span> Refresh Advisor
               </button>
            </div>
            <div className="whitespace-pre-wrap text-slate-700 leading-relaxed font-bold text-3xl bg-pink-50/30 p-20 rounded-[5rem] border-2 border-pink-50 shadow-inner">
              {insights}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIInsightsPanel;
