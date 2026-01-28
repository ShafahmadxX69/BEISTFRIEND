
import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie
} from 'recharts';
import { DashboardStats, ProductionItem } from '../types';

interface DashboardProps {
  stats: DashboardStats;
  data: ProductionItem[];
}

const Dashboard: React.FC<DashboardProps> = ({ stats, data }) => {
  const chartData = useMemo(() => {
    return data.map(item => ({
      name: item.sku,
      order: item.order,
      produced: item.produced
    }));
  }, [data]);

  const pieData = useMemo(() => [
    { name: 'Produced', value: stats.totalProduced, color: '#ff7a91' },
    { name: 'Remaining', value: stats.totalRemaining, color: '#ffd1d9' }
  ], [stats]);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Production Order" 
          value={stats.totalOrder.toLocaleString()} 
          icon="fa-box-open" 
          color="text-slate-700"
        />
        <StatCard 
          title="Items Produced" 
          value={stats.totalProduced.toLocaleString()} 
          icon="fa-industry" 
          color="text-pink-500"
        />
        <StatCard 
          title="Completion Rate" 
          value={`${stats.completionRate}%`} 
          icon="fa-chart-pie" 
          color="text-emerald-500"
        />
        <StatCard 
          title="Delayed Items" 
          value={stats.delayedItems.toString()} 
          icon="fa-triangle-exclamation" 
          color="text-rose-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl stats-card-shadow border border-pink-100">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <i className="fas fa-chart-column text-pink-400"></i>
            Order vs. Production by SKU
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f5" />
                <XAxis dataKey="name" fontSize={12} axisLine={false} tickLine={false} />
                <YAxis fontSize={12} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="order" name="Target Order" fill="#ffd1d9" radius={[4, 4, 0, 0]} />
                <Bar dataKey="produced" name="Produced" fill="#ff7a91" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl stats-card-shadow border border-pink-100 flex flex-col items-center justify-center">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2 w-full">
            <i className="fas fa-circle-notch text-pink-400"></i>
            Total Completion
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="text-center">
            <p className="text-3xl font-black text-slate-800">{stats.completionRate}%</p>
            <p className="text-sm text-slate-400 uppercase tracking-widest font-semibold">Done</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string; icon: string; color: string }> = ({ title, value, icon, color }) => (
  <div className="bg-white p-6 rounded-2xl stats-card-shadow border border-pink-100 transition-all hover:scale-[1.02]">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-medium text-slate-400 mb-1">{title}</p>
        <h4 className={`text-2xl font-black ${color}`}>{value}</h4>
      </div>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-pink-50 ${color}`}>
        <i className={`fas ${icon} text-xl`}></i>
      </div>
    </div>
  </div>
);

export default Dashboard;
