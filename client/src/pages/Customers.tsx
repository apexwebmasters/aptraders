import React, { useState, useEffect } from 'react';
import { db } from '../services/mockDb';
import { Customer, Sale } from '../types';
import { Search, User, Phone, MapPin, IndianRupee, Clock, PlusCircle, CheckCircle } from 'lucide-react';

interface CustomersProps {
  initialSelectedId?: number | null;
}

export const Customers: React.FC<CustomersProps> = ({ initialSelectedId }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [customerSales, setCustomerSales] = useState<Sale[]>([]);
  
  // Payment Modal
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');

  useEffect(() => {
    setCustomers(db.getCustomers());
  }, []);

  useEffect(() => {
    if (initialSelectedId) {
      setSelectedCustomerId(initialSelectedId);
    }
  }, [initialSelectedId]);

  useEffect(() => {
    if (selectedCustomerId) {
      setCustomerSales(db.getSalesByCustomerId(selectedCustomerId));
    }
  }, [selectedCustomerId]);

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.phone_number.includes(searchTerm)
  );

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);

  const handleSettleDue = () => {
      if (!selectedCustomer || !paymentAmount) return;
      const amount = parseFloat(paymentAmount);
      if (isNaN(amount) || amount <= 0) {
          alert("Please enter a valid amount");
          return;
      }
      if (amount > selectedCustomer.current_credit_balance) {
          alert("Amount exceeds current due balance.");
          return;
      }

      db.recordCustomerPayment(selectedCustomer.id, amount);
      
      // Refresh Data
      setCustomers([...db.getCustomers()]);
      setIsPaymentModalOpen(false);
      setPaymentAmount('');
  };

  return (
    <div className="flex h-full gap-6">
      {/* Left Pane: Customer List */}
      <div className="w-1/3 flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50">
           <h2 className="text-lg font-bold text-slate-800 mb-3 flex items-center">
               <User className="w-5 h-5 mr-2 text-blue-600" /> 
               Customers
           </h2>
           <div className="relative">
             <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
             <input 
                type="text" 
                placeholder="Search Name or Phone..." 
                className="w-full pl-9 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
             />
           </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
            {filteredCustomers.map(customer => (
                <button
                    key={customer.id}
                    onClick={() => setSelectedCustomerId(customer.id)}
                    className={`w-full text-left p-4 border-b border-slate-50 transition-colors flex justify-between items-center ${
                        selectedCustomerId === customer.id ? 'bg-blue-50 border-blue-100' : 'hover:bg-slate-50'
                    }`}
                >
                    <div>
                        <div className={`font-semibold ${selectedCustomerId === customer.id ? 'text-blue-800' : 'text-slate-800'}`}>
                            {customer.name}
                        </div>
                        <div className="text-xs text-slate-500 flex items-center mt-1">
                            <Phone className="w-3 h-3 mr-1" /> {customer.phone_number}
                        </div>
                    </div>
                    {customer.current_credit_balance > 0 && (
                        <div className="text-right">
                             <div className="text-xs text-slate-400 uppercase font-bold">Due</div>
                             <div className="text-sm font-bold text-red-600">₹{customer.current_credit_balance.toFixed(0)}</div>
                        </div>
                    )}
                </button>
            ))}
            {filteredCustomers.length === 0 && (
                <div className="p-8 text-center text-slate-400 text-sm">No customers found.</div>
            )}
        </div>
      </div>

      {/* Right Pane: Customer Details */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          {selectedCustomer ? (
              <>
                 {/* Header Profile */}
                 <div className="p-6 border-b border-slate-100 flex justify-between items-start bg-slate-50/50">
                    <div className="flex gap-4">
                        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-2xl font-bold">
                            {selectedCustomer.name.charAt(0)}
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800">{selectedCustomer.name}</h1>
                            <div className="flex items-center gap-4 mt-1 text-slate-500 text-sm">
                                <span className="flex items-center"><Phone className="w-4 h-4 mr-1"/> {selectedCustomer.phone_number}</span>
                                <span className="flex items-center"><MapPin className="w-4 h-4 mr-1"/> {selectedCustomer.address || 'No Address'}</span>
                            </div>
                            {selectedCustomer.gstin && <div className="text-xs text-slate-400 mt-1">GSTIN: {selectedCustomer.gstin}</div>}
                        </div>
                    </div>
                    
                    {/* Due Box */}
                    <div className="bg-white border border-red-100 p-4 rounded-xl shadow-sm text-right">
                        <div className="text-xs text-slate-500 uppercase font-bold mb-1">Outstanding Due</div>
                        <div className="text-3xl font-extrabold text-red-600">₹{selectedCustomer.current_credit_balance.toFixed(2)}</div>
                        {selectedCustomer.current_credit_balance > 0 && (
                            <button 
                                onClick={() => setIsPaymentModalOpen(true)}
                                className="mt-2 text-xs bg-red-600 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-red-700 flex items-center justify-end w-full"
                            >
                                <CheckCircle className="w-3 h-3 mr-1" /> Settle Due
                            </button>
                        )}
                    </div>
                 </div>

                 {/* Stats Row */}
                 <div className="grid grid-cols-3 divide-x border-b border-slate-100 bg-white">
                     <div className="p-4 text-center">
                         <div className="text-xs text-slate-400 uppercase font-bold">Total Orders</div>
                         <div className="text-xl font-bold text-slate-800">{customerSales.length}</div>
                     </div>
                     <div className="p-4 text-center">
                         <div className="text-xs text-slate-400 uppercase font-bold">Total Spent</div>
                         <div className="text-xl font-bold text-blue-600">
                             ₹{customerSales.reduce((acc, s) => acc + s.total_amount, 0).toLocaleString()}
                         </div>
                     </div>
                     <div className="p-4 text-center">
                         <div className="text-xs text-slate-400 uppercase font-bold">Last Purchase</div>
                         <div className="text-sm font-medium text-slate-800 mt-1">
                             {customerSales.length > 0 
                                ? new Date(customerSales[0].date).toLocaleDateString() 
                                : '-'}
                         </div>
                     </div>
                 </div>

                 {/* Sales History */}
                 <div className="flex-1 overflow-y-auto p-0">
                     <div className="p-4 bg-slate-50 text-xs font-bold text-slate-500 uppercase border-b">Purchase History</div>
                     <table className="w-full text-left border-collapse">
                        <thead className="bg-white text-slate-500 text-xs uppercase sticky top-0">
                            <tr>
                                <th className="p-4 border-b font-medium">Date</th>
                                <th className="p-4 border-b font-medium">Bill #</th>
                                <th className="p-4 border-b font-medium">Items</th>
                                <th className="p-4 border-b font-medium text-right">Amount</th>
                                <th className="p-4 border-b font-medium text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {customerSales.map(sale => (
                                <tr key={sale.id} className="hover:bg-slate-50">
                                    <td className="p-4 text-sm text-slate-600">
                                        <div className="flex items-center">
                                            <Clock className="w-3 h-3 mr-2 text-slate-400"/>
                                            {new Date(sale.date).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm font-mono text-slate-500">#{sale.id.toString().slice(-6)}</td>
                                    <td className="p-4 text-sm text-slate-600">
                                        {sale.items?.length || 0} items
                                    </td>
                                    <td className="p-4 text-right font-bold text-slate-800">
                                        ₹{sale.total_amount.toFixed(2)}
                                    </td>
                                    <td className="p-4 text-center">
                                        <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-full ${
                                            sale.payment_status === 'Paid' ? 'bg-green-100 text-green-700' :
                                            sale.payment_status === 'Credit' ? 'bg-red-100 text-red-700' : 
                                            'bg-yellow-100 text-yellow-700'
                                        }`}>
                                            {sale.payment_status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                             {customerSales.length === 0 && (
                                <tr><td colSpan={5} className="p-8 text-center text-slate-400 text-sm">No purchase history.</td></tr>
                            )}
                        </tbody>
                     </table>
                 </div>
              </>
          ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                  <User className="w-16 h-16 mb-4 opacity-20" />
                  <p>Select a customer to view details</p>
              </div>
          )}
      </div>

      {/* Settle Due Modal */}
      {isPaymentModalOpen && selectedCustomer && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm">
                  <div className="p-5 border-b bg-slate-50 rounded-t-xl">
                      <h3 className="text-lg font-bold text-slate-800">Record Payment</h3>
                      <p className="text-sm text-slate-500">Settle dues for {selectedCustomer.name}</p>
                  </div>
                  <div className="p-6">
                      <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Amount Received (₹)</label>
                      <input 
                        type="number" 
                        autoFocus
                        className="w-full border rounded-lg p-3 text-lg font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="0.00"
                        value={paymentAmount}
                        onChange={e => setPaymentAmount(e.target.value)}
                      />
                      <div className="mt-2 text-xs text-red-500">
                          Max Due: ₹{selectedCustomer.current_credit_balance.toFixed(2)}
                      </div>
                  </div>
                  <div className="p-5 border-t flex justify-end gap-3">
                      <button onClick={() => setIsPaymentModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium text-sm">Cancel</button>
                      <button onClick={handleSettleDue} className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold shadow hover:bg-blue-700 text-sm">Confirm Payment</button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};