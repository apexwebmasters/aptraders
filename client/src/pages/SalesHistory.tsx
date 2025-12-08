import React, { useState, useEffect } from 'react';
import { db } from '../services/mockDb';
import { Sale } from '../types';
import { IndianRupee, Calendar, Search } from 'lucide-react';

export const SalesHistory: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // In a real app, fetch from /api/sales/history
    // Here we use mockDb
    setSales(db.getSales());
  }, []);

  // Filter Logic
  const filteredSales = sales.filter(s => 
    s.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.id.toString().includes(searchTerm)
  );

  // Calculate Today's Revenue
  const todayStr = new Date().toDateString();
  const revenueToday = sales
    .filter(s => new Date(s.date).toDateString() === todayStr)
    .reduce((sum, s) => sum + s.total_amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Sales History</h2>
        <div className="relative">
             <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
             <input 
                type="text" 
                placeholder="Search Bill # or Name"
                className="pl-9 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none w-64"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
             />
        </div>
      </div>

      {/* Summary Card */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 rounded-xl shadow-lg text-white">
        <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-lg">
                <IndianRupee className="w-8 h-8" />
            </div>
            <div>
                <p className="text-blue-100 text-sm font-medium uppercase tracking-wide">Today's Collection</p>
                <p className="text-4xl font-bold mt-1">₹{revenueToday.toLocaleString()}</p>
            </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase">Date & Time</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase">Bill #</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase">Customer</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase">Payment</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Amount</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {filteredSales.slice(0, 50).map((sale) => (
                    <tr key={sale.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4 text-sm text-slate-600">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-3 h-3 text-slate-400" />
                                <div>
                                    <div>{new Date(sale.date).toLocaleDateString()}</div>
                                    <div className="text-xs text-slate-400">{new Date(sale.date).toLocaleTimeString()}</div>
                                </div>
                            </div>
                        </td>
                        <td className="p-4 font-mono text-sm font-medium text-slate-600">
                            #{sale.id.toString().slice(-6)}
                        </td>
                        <td className="p-4 font-medium text-slate-800">
                            {sale.customer_name}
                        </td>
                        <td className="p-4">
                            <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                                sale.payment_status === 'Paid' ? 'bg-green-100 text-green-700' :
                                sale.payment_status === 'Credit' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                            }`}>
                                {sale.payment_status}
                            </span>
                        </td>
                        <td className="p-4 text-right font-bold text-slate-900">
                            ₹{sale.total_amount.toFixed(2)}
                        </td>
                    </tr>
                ))}
                {filteredSales.length === 0 && (
                    <tr>
                        <td colSpan={5} className="p-8 text-center text-slate-400">No transactions found.</td>
                    </tr>
                )}
            </tbody>
        </table>
      </div>
    </div>
  );
};