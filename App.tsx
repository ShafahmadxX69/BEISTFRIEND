
import React, { useState, useEffect, useMemo } from 'react';
import { fetchProductionData, calculateStats } from './services/dataService';
import { ProductionItem, ViewType, DashboardStats } from './types';
import ProductionTable from './components/ProductionTable';
import DashboardView from './components/DashboardView';
import AIInsightsPanel from './components/AIInsightsPanel';
import InvoiceChecker from './components/InvoiceChecker';

const App: React.FC = () => {
  const [data, setData] = useState<ProductionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<ViewType>('dashboard');
  const [tableFilter, setTableFilter] = useState('');

  const stats = useMemo(() => calculateStats(data), [data]);

  useEffect(() => {
    const load = async () => {
      try {
        setError(null);
        setLoading(true);
        const result = await fetchProductionData();
        setData(result);
      } catch (err) {
        console.error("Failed to load data", err);
        setError("Network Error: Ensure your internet is connected and the data source is accessible.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleDashboardClick = (variantFilter: string) => {
    setTableFilter(variantFilter);
    setView('table');
  };

  const handleSidebarNav = (newView: ViewType) => {
    if (newView !== 'table') {
      setTableFilter('');
    }
    setView(newView);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#fffafa]">
        <div className="w-24 h-24 border-8 border-pink-100 border-t-[#ff8fa3] rounded-full animate-spin"></div>
        <p className="mt-8 text-[#ff8fa3] font-black text-xl tracking-[0.4em] uppercase animate-pulse text-center px-6">Initializing Command Center</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#fffafa] px-10 text-center">
        <h2 className="text-6xl font-black text-slate-800 tracking-tighter">System Offline</h2>
        <p className="text-slate-500 mt-6 max-w-2xl font-bold text-xl">{error}</p>
        <button onClick={() => window.location.reload()} className="mt-12 px-16 py-6 bg-pink-500 text-white rounded-[2rem] font-black uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all text-xl">Reconnect</button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#fffafb] text-slate-900 w-full overflow-x-hidden">
      {/* Emilio Sidebar */}
      <aside className="w-80 bg-[#2d1b2e] text-white fixed h-full hidden xl:flex flex-col shadow-2xl z-20">
        <div className="p-10 border-b border-white/5">
          <div className="flex items-center gap-4">
             <div className="w-16 h-16 bg-gradient-to-br from-[#ffafbd] to-[#ffc3a0] rounded-2xl flex items-center justify-center shadow-2xl">
                <span className="text-4xl">🧳</span>
             </div>
             <div>
               <h1 className="text-2xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[#ffafbd] to-[#ffc3a0]">BEIS BASE</h1>
               <p className="text-[10px] text-pink-300 uppercase tracking-[0.4em] font-black mt-1">EMILIO'S WEB</p>
             </div>
          </div>
        </div>
        
        <nav className="flex-1 p-6 space-y-4 mt-8">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: '📊' },
            { id: 'table', label: 'Production', icon: '👜' },
            { id: 'invoice-checker', label: 'Invoice Checker', icon: '📦' },
            { id: 'ai-insights', label: 'AI Insights', icon: '✨' },
          ].map((item) => (
            <button 
              key={item.id}
              onClick={() => handleSidebarNav(item.id as ViewType)}
              className={`w-full text-left px-8 py-5 rounded-3xl flex items-center gap-6 transition-all duration-300 group ${view === item.id ? 'bg-gradient-to-r from-[#ff8fa3] to-[#ffb347] text-white shadow-xl shadow-[#ff8fa3]/30' : 'text-slate-400 hover:text-pink-200 hover:bg-white/5'}`}
            >
              <span className="text-3xl group-hover:scale-110 transition-transform">{item.icon}</span>
              <span className="text-lg font-black tracking-tight">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-8 border-t border-white/5">
           <div className="p-6 bg-white/5 rounded-3xl border border-white/10 text-center">
              <p className="text-[10px] font-black text-pink-300 uppercase tracking-[0.4em] mb-4">System Status</p>
              <div className="flex justify-between items-center mb-2">
                 <span className="text-xs font-bold text-slate-400">Database</span>
                 <span className="text-xs font-black text-emerald-400 uppercase">Live</span>
              </div>
              <div className="flex justify-between items-center">
                 <span className="text-xs font-bold text-slate-400">AI Logic</span>
                 <span className="text-xs font-black text-pink-400 uppercase">Synced</span>
              </div>
           </div>
        </div>
      </aside>

      <main className="flex-1 xl:ml-80 min-h-screen flex flex-col w-full">
        <header className="bg-white/95 backdrop-blur-3xl border-b border-pink-50 sticky top-0 z-10 px-10 py-10 flex items-center justify-between shadow-sm">
          <div>
            <h2 className="text-6xl font-black text-slate-900 tracking-tighter capitalize leading-none">{view.replace('-', ' ')}</h2>
            <p className="text-[14px] text-pink-500 font-black uppercase tracking-[0.4em] mt-4">Manufacturing Command Intelligence</p>
          </div>
          <div className="flex items-center gap-10">
            <div className="flex flex-col text-right hidden lg:block">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Active Operator</p>
              <p className="text-xl font-black text-slate-800 tracking-tight mt-1">Emilio Control</p>
            </div>
            <div className="h-16 w-16 bg-gradient-to-br from-[#ffafbd] to-[#ffc3a0] rounded-2xl flex items-center justify-center shadow-2xl ring-8 ring-pink-50 group transition-all hover:scale-110 active:scale-95">
              <span className="text-white text-2xl font-black">EM</span>
            </div>
          </div>
        </header>

        <div className="p-8 xl:p-14 w-full flex-1 overflow-x-hidden">
          <div className="w-full max-w-none">
            {view === 'dashboard' && <DashboardView data={data} stats={stats} onVariantClick={handleDashboardClick} />}
            {view === 'table' && <ProductionTable data={data} initialSearch={tableFilter} />}
            {view === 'invoice-checker' && <InvoiceChecker />}
            {view === 'ai-insights' && <AIInsightsPanel data={data} />}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
