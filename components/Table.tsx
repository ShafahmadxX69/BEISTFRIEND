
import React from 'react';
import { ProductionItem } from '../types';

interface TableProps {
  data: ProductionItem[];
  onSelectItem: (item: ProductionItem) => void;
}

const Table: React.FC<TableProps> = ({ data, onSelectItem }) => {
  return (
    <div className="bg-white rounded-2xl stats-card-shadow border border-pink-100 overflow-hidden animate-fadeIn">
      <div className="p-6 border-b border-pink-50 flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <i className="fas fa-list-check text-pink-400"></i>
          Production Queue
        </h3>
        <span className="text-xs bg-pink-50 text-pink-500 px-3 py-1 rounded-full font-bold uppercase tracking-wider">
          {data.length} Units Active
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 text-slate-400 text-xs uppercase font-bold tracking-widest">
              <th className="px-6 py-4">PO / Item Name</th>
              <th className="px-6 py-4">Target</th>
              <th className="px-6 py-4">Produced</th>
              <th className="px-6 py-4">Progress</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Line</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-pink-50">
            {data.map((item, idx) => {
              // Fixed property names to match ProductionItem interface
              const progress = item.orderQty > 0 ? Math.round((item.producedQty / item.orderQty) * 100) : 0;
              const status = item.producedQty >= item.orderQty ? 'Completed' : 'In Progress';
              
              return (
                <tr key={idx} className="hover:bg-pink-50/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-800">{item.beisPo}</div>
                    <div className="text-xs text-slate-400">{item.modelType}</div>
                  </td>
                  <td className="px-6 py-4 text-slate-600 font-medium">{item.orderQty}</td>
                  <td className="px-6 py-4 text-pink-600 font-bold">{item.producedQty}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-1.5 bg-pink-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-pink-400 transition-all duration-500" 
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        ></div>
                      </div>
                      <span className="text-xs font-bold text-slate-500">{progress}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={status} />
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-semibold text-slate-600">{item.extractedLine || 'N/A'}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => onSelectItem(item)}
                      className="text-pink-400 hover:text-pink-600 font-bold text-xs uppercase tracking-wider p-2"
                    >
                      <i className="fas fa-file-invoice mr-2"></i>
                      Details
                    </button>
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

// Fixed prop type to generic string to handle dynamic statuses
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, string> = {
    'Completed': 'bg-emerald-50 text-emerald-600',
    'In Progress': 'bg-blue-50 text-blue-600',
    'Delayed': 'bg-rose-50 text-rose-600',
    'Pending': 'bg-slate-100 text-slate-600',
  };
  return (
    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-md uppercase ${styles[status] || styles['Pending']}`}>
      {status}
    </span>
  );
};

// Fixed PriorityTag to use a more generic string prop if needed, 
// but removed from main table for now to match actual data availability
const PriorityTag: React.FC<{ priority: string }> = ({ priority }) => {
  const icons: Record<string, string> = {
    'High': 'fa-angles-up text-rose-500',
    'Medium': 'fa-angle-up text-orange-400',
    'Low': 'fa-minus text-slate-300',
  };
  return (
    <div className="flex items-center gap-2">
      <i className={`fas ${icons[priority] || 'fa-minus text-slate-300'}`}></i>
      <span className="text-xs font-semibold text-slate-600">{priority}</span>
    </div>
  );
};

export default Table;
