
import React, { useState, useEffect } from 'react';
import { db } from '../services/mockDb';
import { Sale, SaleItem } from '../types';
import { IndianRupee, Calendar, Search, RotateCcw, X, Check } from 'lucide-react';

export const SalesHistory: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Return Modal State
  const [selectedSaleForReturn, setSelectedSaleForReturn] = useState<Sale | null>(null);
  const [returnQtys, setReturnQtys] = useState<Record<number, number>>({});
  const [statusMsg, setStatusMsg] = useState<string|null>(null);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
      setSales(db.getSales());
  };

  // Filter Logic
  const filteredSales = sales.filter(s => 
    s.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.id.toString().includes(searchTerm)
  );

  // Calculate Today's Revenue (Actual Cash Collected)
  const todayStr = new Date().toDateString();
  const revenueToday = sales
    .filter(s => new Date(s.date).toDateString() === todayStr)
    .reduce((sum, s) => sum + (s.total_amount - s.balance_due), 0);

  // --- Return Logic ---
  const openReturnModal = (sale: Sale) => {
      setSelectedSaleForReturn(sale);
      setReturnQtys({});
  };

  const handleReturnQtyChange = (itemId: number, val: string, max: number) => {
      const qty = parseInt(val);
      if (isNaN(qty) || qty < 0) return;
      if (qty > max) return;
      setReturnQtys(prev => ({...prev, [itemId]: qty}));
  };

  const submitReturn = (itemId: number) => {
      if (!selectedSaleForReturn) return;
      const qty = returnQtys[itemId] || 0;
      if (qty <= 0) return;

      try {
          db.processSalesReturn(selectedSaleForReturn.id, itemId, qty);
          setStatusMsg(`Successfully returned ${qty} items.`);
          setTimeout(() => setStatusMsg(null), 3000);
          refreshData();
          // Update local modal state
          const updatedSale = db.getSales().find(s => s.id === selectedSaleForReturn.id);
          if (updatedSale) setSelectedSaleForReturn(updatedSale);
          setReturnQtys(prev => ({...prev, [itemId]: 0}));
      } catch (e: any) {
          alert(e.message);
      }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Sales History</h2>
        <div className="relative w-full md:w-auto">
             <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
             <input 
                type="text" 
                placeholder="Search Bill # or Name"
                className="w-full md:w-64 pl-9 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
             />
        </div>
      </div>

      {statusMsg && (
          <div className="bg-green-100 text-green-700 p-3 rounded-lg border border-green-200 text-center font-bold">
              {statusMsg}
          </div>
      )}

      {/* Summary Card */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 rounded-xl shadow-lg text-white">
        <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-lg">
                <IndianRupee className="w-8 h-8" />
            </div>
            <div>
                <p className="text-blue-100 text-sm font-medium uppercase tracking-wide">Today's Collection</p>
                <p className="text-4xl font-bold mt-1">₹{revenueToday.toLocaleString()}</p>
                <p className="text-xs text-blue-200 mt-1">Calculated as Total Sales - Credit Given</p>
            </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
                <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">Date & Time</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">Bill #</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">Customer</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">Payment</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Bill Amount</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">Actions</th>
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
                            <td className="p-4 text-center">
                                <button 
                                    onClick={() => openReturnModal(sale)}
                                    className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-medium flex items-center gap-1 mx-auto"
                                >
                                    <RotateCcw className="w-3 h-3"/> Return
                                </button>
                            </td>
                        </tr>
                    ))}
                    {filteredSales.length === 0 && (
                        <tr>
                            <td colSpan={6} className="p-8 text-center text-slate-400">No transactions found.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>

      {/* Return Modal */}
      {selectedSaleForReturn && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                  <div className="p-4 border-b bg-slate-50 rounded-t-xl flex justify-between items-center">
                      <div>
                          <h3 className="font-bold text-slate-800">Return Items</h3>
                          <p className="text-xs text-slate-500">Bill #{selectedSaleForReturn.id.toString().slice(-6)} • {selectedSaleForReturn.customer_name}</p>
                      </div>
                      <button onClick={() => setSelectedSaleForReturn(null)}><X className="w-6 h-6 text-slate-400 hover:text-red-500"/></button>
                  </div>
                  
                  <div className="p-4 overflow-y-auto flex-1">
                      <table className="w-full text-sm text-left">
                          <thead className="bg-slate-100 text-slate-500 font-bold">
                              <tr>
                                  <th className="p-3">Item</th>
                                  <th className="p-3 text-right">Sold Qty</th>
                                  <th className="p-3 text-right">Returned</th>
                                  <th className="p-3 text-center">Return Now</th>
                                  <th className="p-3">Action</th>
                              </tr>
                          </thead>
                          <tbody className="divide-y">
                              {selectedSaleForReturn.items?.map(item => {
                                  const alreadyReturned = item.returned_quantity || 0;
                                  const maxReturnable = item.quantity - alreadyReturned;
                                  const currentInput = returnQtys[item.id] || 0;
                                  
                                  return (
                                    <tr key={item.id}>
                                        <td className="p-3 font-medium">{item.product_name}</td>
                                        <td className="p-3 text-right">{item.quantity}</td>
                                        <td className="p-3 text-right text-red-500">{alreadyReturned > 0 ? alreadyReturned : '-'}</td>
                                        <td className="p-3 text-center">
                                            {maxReturnable > 0 ? (
                                                <input 
                                                    type="number" 
                                                    className="w-16 border rounded p-1 text-center"
                                                    value={currentInput || ''}
                                                    placeholder="0"
                                                    onChange={e => handleReturnQtyChange(item.id, e.target.value, maxReturnable)}
                                                />
                                            ) : (
                                                <span className="text-xs text-slate-400 italic">Fully Returned</span>
                                            )}
                                        </td>
                                        <td className="p-3">
                                            {maxReturnable > 0 && (
                                                <button 
                                                    disabled={currentInput <= 0}
                                                    onClick={() => submitReturn(item.id)}
                                                    className="bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50 disabled:hover:bg-red-50 px-3 py-1 rounded text-xs font-bold flex items-center"
                                                >
                                                    <Check className="w-3 h-3 mr-1"/> Confirm
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                  );
                              })}
                          </tbody>
                      </table>
                  </div>
                  
                  <div className="p-4 bg-slate-50 text-xs text-slate-500 border-t">
                      Note: Returns will restore stock quantity and adjust customer credit balance if applicable.
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};
