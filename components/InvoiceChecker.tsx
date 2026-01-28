
import React, { useState } from 'react';
import { fetchInvoiceData } from '../services/dataService';
import { InvoiceItem } from '../types';

const InvoiceChecker: React.FC = () => {
  const [brand, setBrand] = useState('');
  const [invoice, setInvoice] = useState('');
  const [results, setResults] = useState<InvoiceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!brand || !invoice) return;
    setLoading(true);
    setSearched(true);
    try {
      const data = await fetchInvoiceData(brand, invoice);
      setResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const totalQty = results.reduce((acc, curr) => acc + curr.QTY, 0);

  return (
    <div className="space-y-16 animate-fadeIn">
      <div className="bg-white p-16 rounded-[4rem] border border-pink-50 shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 items-end gap-12">
          <div>
            <label className="text-lg font-black text-pink-400 uppercase tracking-[0.4em] mb-5 block ml-6">BRAND 🎒</label>
            <input type="text" placeholder="e.g. BEIS" className="w-full px-10 py-8 bg-pink-50/30 border-2 border-pink-100 rounded-[2.5rem] text-3xl font-black text-slate-700 focus:outline-none focus:ring-8 focus:ring-pink-100 transition-all" value={brand} onChange={(e) => setBrand(e.target.value)} />
          </div>
          <div>
            <label className="text-lg font-black text-pink-400 uppercase tracking-[0.4em] mb-5 block ml-6">INVOICE NUMBER 👜</label>
            <input type="text" placeholder="e.g. INV-12345" className="w-full px-10 py-8 bg-pink-50/30 border-2 border-pink-100 rounded-[2.5rem] text-3xl font-black text-slate-700 focus:outline-none focus:ring-8 focus:ring-pink-100 transition-all" value={invoice} onChange={(e) => setInvoice(e.target.value)} />
          </div>
          <button onClick={handleSearch} disabled={loading || !brand || !invoice} className="w-full px-12 py-8 bg-gradient-to-r from-[#ff8fa3] to-[#ffb347] text-white rounded-[2.5rem] font-black uppercase tracking-widest shadow-lg hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 text-2xl">
            {loading ? "Verifying..." : "Verify Inventory"}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[5rem] border border-pink-50 shadow-2xl overflow-hidden min-h-[600px]">
        <div className="p-16 border-b-2 border-pink-50 flex justify-between items-center">
           <h3 className="text-4xl font-black text-slate-800 flex items-center gap-6">📋 INVOICE RECORDS</h3>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#2d1b2e] text-pink-200 uppercase text-lg tracking-[0.4em] font-black">
                <th className="px-14 py-10">PO #</th>
                <th className="px-14 py-10">Product</th>
                <th className="px-14 py-10">Variant</th>
                <th className="px-14 py-10 text-right">Qty</th>
                <th className="px-14 py-10 text-center">Status</th>
                <th className="px-14 py-10">Logistics</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-pink-50">
              {results.length > 0 ? (
                results.map((row, i) => (
                  <tr key={i} className="hover:bg-pink-50/20 transition-all">
                    <td className="px-14 py-10 font-black text-slate-700 text-3xl">{row.PO}</td>
                    <td className="px-14 py-10 font-bold text-slate-500 uppercase text-xl">{row.TYPE}</td>
                    <td className="px-14 py-10 font-black text-slate-800 text-2xl">{row.COLOR} / {row.SIZE}</td>
                    <td className="px-14 py-10 text-right font-black text-4xl text-pink-500">{row.QTY.toLocaleString()}</td>
                    <td className="px-14 py-10 text-center">
                      <span className={`px-8 py-3 rounded-[2rem] text-sm font-black uppercase tracking-widest border-2 ${row.QTY_STATUS === 'READY' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                        {row.QTY_STATUS}
                      </span>
                    </td>
                    <td className="px-14 py-10 text-lg font-black text-slate-400 uppercase tracking-widest">{row.INV_STATUS}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-14 py-44 text-center text-pink-200 font-black uppercase tracking-widest text-2xl">
                    {searched ? "No Records Located" : "Initialize Search"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {results.length > 0 && (
          <div className="p-16 bg-pink-50/30 border-t-2 border-pink-100 flex flex-col md:flex-row justify-between items-center gap-12">
            <p className="text-5xl font-black text-pink-600 tracking-tighter">TOTAL: {totalQty.toLocaleString()} PCS 🧳</p>
            <button onClick={() => window.print()} className="px-12 py-5 bg-white border-4 border-pink-100 rounded-[2rem] text-lg font-black text-pink-500 uppercase tracking-widest shadow-md">Export Inventory</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoiceChecker;
