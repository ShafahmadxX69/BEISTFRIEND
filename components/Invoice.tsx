
import React from 'react';
import { ProductionItem } from '../types';

interface InvoiceProps {
  item: ProductionItem;
  onClose: () => void;
}

const Invoice: React.FC<InvoiceProps> = ({ item, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl animate-scaleUp">
        <div className="bg-slate-900 p-8 text-white flex justify-between items-start">
          <div>
            <div className="bg-pink-500 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded inline-block mb-3">
              Production Invoice
            </div>
            <h2 className="text-3xl font-black">ORDER {item.id}</h2>
            <p className="text-slate-400 font-medium">Generated on {new Date().toLocaleDateString()}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>

        <div className="p-8 space-y-8">
          <div className="grid grid-cols-2 gap-8 border-b border-pink-50 pb-8">
            <div>
              <p className="text-xs uppercase text-slate-400 font-bold tracking-widest mb-2">Production Line Info</p>
              <h4 className="font-bold text-slate-800 text-lg">{item.name}</h4>
              <p className="text-slate-500 font-medium">SKU: {item.sku}</p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase text-slate-400 font-bold tracking-widest mb-2">Status</p>
              <h4 className="font-bold text-pink-500 text-lg uppercase">{item.status}</h4>
              <p className="text-slate-500 font-medium">Updated: {item.lastUpdated}</p>
            </div>
          </div>

          <div className="bg-pink-50/50 rounded-2xl p-6">
            <div className="flex justify-between items-center mb-4 border-b border-pink-100 pb-4">
              <span className="text-slate-500 font-bold uppercase text-xs">Requirement</span>
              <span className="text-slate-500 font-bold uppercase text-xs">Quantity</span>
            </div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-slate-700 font-semibold">Total Unit Order</span>
              <span className="text-slate-800 font-black">{item.order}</span>
            </div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-slate-700 font-semibold">Currently Produced</span>
              <span className="text-slate-800 font-black">{item.produced}</span>
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-pink-100">
              <span className="text-slate-900 font-black text-lg">Remaining to Target</span>
              <span className="text-pink-600 font-black text-2xl">{item.order - item.produced}</span>
            </div>
          </div>

          <div className="flex gap-4">
            <button className="flex-1 bg-pink-500 hover:bg-pink-600 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-pink-200">
              <i className="fas fa-print mr-2"></i> Print Label
            </button>
            <button className="flex-1 bg-slate-800 hover:bg-slate-900 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-slate-200">
              <i className="fas fa-file-pdf mr-2"></i> Export PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Invoice;
