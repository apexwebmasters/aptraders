
import React, { useState, useEffect } from 'react';
import { db } from '../services/mockDb';
import { Supplier, Product } from '../types';
import { Import, Search, Plus, Trash2, Save, ShoppingCart, Truck } from 'lucide-react';

export const PurchaseEntry: React.FC = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  
  // Purchase Form State
  const [selectedSupplierId, setSelectedSupplierId] = useState<number | ''>('');
  const [invoiceNo, setInvoiceNo] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentStatus, setPaymentStatus] = useState<'Paid' | 'Credit'>('Credit');
  
  // Item Entry State
  const [items, setItems] = useState<{product: Product, quantity: number, buy_price: number}[]>([]);
  const [productSearch, setProductSearch] = useState('');
  
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    setSuppliers(db.getSuppliers());
    setProducts(db.getProducts());
  }, []);

  const filteredProducts = productSearch 
    ? db.searchProducts(productSearch) 
    : [];

  const addItem = (product: Product) => {
      const existing = items.find(i => i.product.id === product.id);
      if(existing) return; 
      
      setItems([...items, { product, quantity: 1, buy_price: product.buy_price }]);
      setProductSearch('');
  };

  const updateItem = (index: number, field: 'quantity' | 'buy_price', value: string) => {
      const val = parseFloat(value);
      if (isNaN(val) || val < 0) return;
      
      const newItems = [...items];
      newItems[index] = { ...newItems[index], [field]: val };
      setItems(newItems);
  };

  const removeItem = (index: number) => {
      const newItems = [...items];
      newItems.splice(index, 1);
      setItems(newItems);
  };

  const handleSavePurchase = () => {
      if (!selectedSupplierId || !invoiceNo || items.length === 0) {
          alert("Please fill supplier, invoice number and add at least one item.");
          return;
      }

      try {
          db.createPurchase({
              supplier_id: Number(selectedSupplierId),
              invoice_no: invoiceNo,
              date: purchaseDate,
              payment_status: paymentStatus,
              items: items
          });
          
          setStatusMsg("Purchase Recorded & Stock Updated Successfully!");
          
          // Reset Form
          setItems([]);
          setInvoiceNo('');
          setProductSearch('');
          setSuppliers(db.getSuppliers()); // Refresh balances
          setProducts(db.getProducts()); // Refresh stock data
          
          setTimeout(() => setStatusMsg(null), 3000);
      } catch (e: any) {
          alert(e.message);
      }
  };

  const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.buy_price), 0);

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
               <Import className="w-6 h-6 text-green-600"/> Purchase Entry (Inward Stock)
           </h2>
           <p className="text-slate-500 text-sm">Record supplier invoices and update stock</p>
        </div>
      </div>

      {statusMsg && (
        <div className="bg-green-100 text-green-700 p-3 rounded border border-green-200 font-bold text-center">
            {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full min-h-0">
          {/* Left: Invoice Details */}
          <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col gap-4 overflow-y-auto">
              <h3 className="font-bold text-slate-700 border-b pb-2">Invoice Details</h3>
              
              <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Select Supplier</label>
                  <select 
                    className="w-full border rounded p-2.5 bg-slate-50"
                    value={selectedSupplierId}
                    onChange={e => setSelectedSupplierId(Number(e.target.value))}
                  >
                      <option value="">-- Choose Supplier --</option>
                      {suppliers.map(s => (
                          <option key={s.id} value={s.id}>{s.name} (Due: ₹{s.balance_payable})</option>
                      ))}
                  </select>
              </div>

              <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Invoice Number</label>
                  <input 
                    type="text" 
                    className="w-full border rounded p-2.5 font-mono uppercase"
                    placeholder="e.g. INV-2024-001"
                    value={invoiceNo}
                    onChange={e => setInvoiceNo(e.target.value)}
                  />
              </div>

              <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Purchase Date</label>
                  <input 
                    type="date" 
                    className="w-full border rounded p-2.5"
                    value={purchaseDate}
                    onChange={e => setPurchaseDate(e.target.value)}
                  />
              </div>

              <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Payment Status</label>
                  <div className="flex gap-2">
                      <button 
                        onClick={() => setPaymentStatus('Credit')}
                        className={`flex-1 py-2 rounded font-bold border ${paymentStatus === 'Credit' ? 'bg-red-100 text-red-700 border-red-300' : 'bg-white text-slate-500'}`}
                      >
                          Credit
                      </button>
                      <button 
                        onClick={() => setPaymentStatus('Paid')}
                        className={`flex-1 py-2 rounded font-bold border ${paymentStatus === 'Paid' ? 'bg-green-100 text-green-700 border-green-300' : 'bg-white text-slate-500'}`}
                      >
                          Paid
                      </button>
                  </div>
              </div>

              <div className="mt-auto pt-6 border-t">
                  <div className="flex justify-between items-center mb-4">
                      <span className="text-slate-500 font-bold">Total Amount</span>
                      <span className="text-2xl font-bold text-slate-800">₹{totalAmount.toLocaleString()}</span>
                  </div>
                  <button 
                    onClick={handleSavePurchase}
                    className="w-full py-3 bg-green-600 text-white font-bold rounded shadow hover:bg-green-700 flex justify-center items-center"
                  >
                      <Save className="w-5 h-5 mr-2" /> Save Purchase
                  </button>
              </div>
          </div>

          {/* Right: Items */}
          <div className="lg:col-span-2 flex flex-col gap-4 min-h-0">
               {/* Product Search */}
               <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 relative">
                   <div className="flex items-center">
                       <Search className="w-5 h-5 text-slate-400 mr-3" />
                       <input 
                          type="text" 
                          placeholder="Search products to add..." 
                          className="flex-1 outline-none text-lg"
                          value={productSearch}
                          onChange={e => setProductSearch(e.target.value)}
                       />
                   </div>
                   {filteredProducts.length > 0 && (
                       <div className="absolute top-full left-0 right-0 bg-white border border-slate-200 rounded-b-xl shadow-lg z-10 max-h-60 overflow-y-auto">
                           {filteredProducts.map(p => (
                               <button 
                                key={p.id} 
                                onClick={() => addItem(p)}
                                className="w-full text-left p-3 hover:bg-slate-50 border-b flex justify-between"
                               >
                                   <span className="font-medium">{p.name}</span>
                                   <span className="text-slate-400 text-sm">{p.stock_quantity} in stock</span>
                               </button>
                           ))}
                       </div>
                   )}
               </div>

               {/* Items Table */}
               <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                   <div className="overflow-y-auto flex-1 p-0">
                       <table className="w-full text-left border-collapse">
                           <thead className="bg-slate-50 border-b border-slate-200 sticky top-0">
                               <tr>
                                   <th className="p-4 text-xs font-bold text-slate-500 uppercase">Product</th>
                                   <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right w-32">Qty</th>
                                   <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right w-32">Cost Price</th>
                                   <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right w-32">Total</th>
                                   <th className="p-4 w-16"></th>
                               </tr>
                           </thead>
                           <tbody className="divide-y divide-slate-100">
                               {items.map((item, idx) => (
                                   <tr key={idx} className="hover:bg-slate-50">
                                       <td className="p-4 font-medium text-slate-700">{item.product.name}</td>
                                       <td className="p-4 text-right">
                                           <input 
                                              type="number" 
                                              className="w-20 border rounded p-1 text-right font-bold"
                                              value={item.quantity}
                                              onChange={e => updateItem(idx, 'quantity', e.target.value)}
                                           />
                                       </td>
                                       <td className="p-4 text-right">
                                            <input 
                                              type="number" 
                                              className="w-24 border rounded p-1 text-right"
                                              value={item.buy_price}
                                              onChange={e => updateItem(idx, 'buy_price', e.target.value)}
                                           />
                                       </td>
                                       <td className="p-4 text-right font-bold text-slate-800">
                                           ₹{(item.quantity * item.buy_price).toLocaleString()}
                                       </td>
                                       <td className="p-4 text-center">
                                           <button onClick={() => removeItem(idx)} className="text-red-400 hover:text-red-600">
                                               <Trash2 className="w-5 h-5" />
                                           </button>
                                       </td>
                                   </tr>
                               ))}
                               {items.length === 0 && (
                                   <tr>
                                       <td colSpan={5} className="p-12 text-center text-slate-400 flex flex-col items-center">
                                           <Truck className="w-12 h-12 mb-3 opacity-20" />
                                           <p>No items added yet. Search above to begin.</p>
                                       </td>
                                   </tr>
                               )}
                           </tbody>
                       </table>
                   </div>
               </div>
          </div>
      </div>
    </div>
  );
};
