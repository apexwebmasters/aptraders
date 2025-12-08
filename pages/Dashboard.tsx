
import React from 'react';
import { db } from '../services/mockDb';
import { TrendingUp, AlertTriangle, Package, DollarSign, Database, RotateCcw, Truck, HardHat } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const Dashboard: React.FC = () => {
  const products = db.getProducts();
  const sales = db.getSales();
  const suppliers = db.getSuppliers();

  const lowStockCount = products.filter(p => p.stock_quantity <= p.low_stock_threshold).length;
  const totalStockValue = products.reduce((acc, p) => acc + (p.buy_price * p.stock_quantity), 0);
  const totalPayableToSuppliers = suppliers.reduce((acc, s) => acc + s.balance_payable, 0);
  
  const todayStr = new Date().toDateString();
  const totalSalesToday = sales
    .filter(s => new Date(s.date).toDateString() === todayStr)
    .reduce((acc, s) => acc + s.total_amount, 0);

  const chartData = [
    { name: 'Mon', sales: 4000 },
    { name: 'Tue', sales: 3000 },
    { name: 'Wed', sales: 2000 },
    { name: 'Thu', sales: 2780 },
    { name: 'Fri', sales: 1890 },
    { name: 'Sat', sales: 2390 },
    { name: 'Sun', sales: 3490 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-black text-slate-800 uppercase tracking-tight flex items-center gap-2">
            <HardHat className="w-8 h-8 text-orange-600" />
            Shop Dashboard
        </h2>
        <button 
            onClick={() => {
                if(confirm("Are you sure? This will delete all sales and custom products and reset to the default 20 items.")) {
                    db.resetData();
                }
            }}
            className="text-xs font-bold text-red-600 hover:text-white hover:bg-red-600 flex items-center gap-2 border-2 border-red-200 px-4 py-2 rounded-lg transition-all uppercase"
        >
            <RotateCcw className="w-4 h-4" /> Reset Database
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500">
            <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-green-100 rounded-lg text-green-700"><DollarSign className="w-6 h-6" /></div>
                <span className="text-[10px] font-black text-green-700 bg-green-100 px-2 py-1 rounded uppercase">Today</span>
            </div>
            <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider">Sales Today</h3>
            <p className="text-3xl font-black text-slate-800 mt-1">₹{totalSalesToday.toLocaleString()}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-red-500">
            <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-red-100 rounded-lg text-red-600"><AlertTriangle className="w-6 h-6" /></div>
                <span className="text-[10px] font-black text-red-700 bg-red-100 px-2 py-1 rounded uppercase">Attention</span>
            </div>
            <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider">Low Stock Items</h3>
            <p className="text-3xl font-black text-slate-800 mt-1">{lowStockCount}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-orange-500">
            <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-orange-100 rounded-lg text-orange-600"><Package className="w-6 h-6" /></div>
            </div>
            <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider">Inventory Value</h3>
            <p className="text-3xl font-black text-slate-800 mt-1">₹{totalStockValue.toLocaleString()}</p>
        </div>

         <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-slate-700">
            <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-slate-100 rounded-lg text-slate-700"><Truck className="w-6 h-6" /></div>
            </div>
            <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider">Supplier Dues</h3>
            <p className="text-3xl font-black text-red-600 mt-1">₹{totalPayableToSuppliers.toLocaleString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-lg text-slate-800 mb-6 uppercase tracking-wide">Weekly Revenue</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 700}} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                        <Tooltip 
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            cursor={{fill: '#f1f5f9'}}
                        />
                        <Bar dataKey="sales" fill="#ea580c" radius={[4, 4, 0, 0]} maxBarSize={50} />
                    </BarChart>
                </ResponsiveContainer>
              </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-lg text-slate-800 mb-4 uppercase tracking-wide">Recent Transactions</h3>
              <div className="space-y-3">
                  {sales.slice(0, 5).map(sale => (
                      <div key={sale.id} className="flex justify-between items-center p-3 hover:bg-slate-50 rounded-lg border border-transparent hover:border-slate-100 transition">
                          <div>
                              <p className="font-bold text-slate-800 text-sm">{sale.customer_name}</p>
                              <p className="text-[10px] text-slate-500 font-mono uppercase">#{sale.id.toString().slice(-6)}</p>
                          </div>
                          <div className="font-black text-green-600 text-sm">
                              +₹{sale.total_amount.toFixed(0)}
                          </div>
                      </div>
                  ))}
                  {sales.length === 0 && <p className="text-slate-400 text-sm italic">No sales recorded yet.</p>}
              </div>
          </div>
      </div>
      
      <div className="text-center text-[10px] font-bold text-slate-400 mt-10 uppercase tracking-widest">
          <p>Local Data Persistence Active • AP Traders System v1.2</p>
      </div>
    </div>
  );
};
