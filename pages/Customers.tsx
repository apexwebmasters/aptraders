
import React, { useState, useEffect } from 'react';
import { db } from '../services/mockDb';
import { Customer, Sale } from '../types';
import { Search, User, Phone, MapPin, Clock, CheckCircle, MessageCircle, Briefcase, ChevronLeft } from 'lucide-react';
import { generatePaymentReminderMessage, openWhatsApp } from '../services/whatsappService';

interface CustomersProps {
  initialSelectedId?: number | null;
}

export const Customers: React.FC<CustomersProps> = ({ initialSelectedId }) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [customerSales, setCustomerSales] = useState<Sale[]>([]);
  
  // Mobile View State
  const [isMobileDetailsOpen, setIsMobileDetailsOpen] = useState(false);
  
  // Payment Modal
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');

  useEffect(() => {
    setCustomers(db.getCustomers());
  }, []);

  useEffect(() => {
    if (initialSelectedId) {
      setSelectedCustomerId(initialSelectedId);
      setIsMobileDetailsOpen(true);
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

  const handleCustomerSelect = (id: number) => {
      setSelectedCustomerId(id);
      setIsMobileDetailsOpen(true);
  };

  const handleBackToList = () => {
      setIsMobileDetailsOpen(false);
  };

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
      const updatedCustomers = db.getCustomers();
      setCustomers(updatedCustomers);
      setIsPaymentModalOpen(false);
      setPaymentAmount('');
  };

  const handleSendReminder = () => {
      if (!selectedCustomer) return;
      const message = generatePaymentReminderMessage(selectedCustomer);
      openWhatsApp(selectedCustomer.phone_number, message);
  };

  const toggleCustomerType = (customer: Customer) => {
      const newType: 'Retail' | 'Wholesale' = customer.customer_type === 'Retail' ? 'Wholesale' : 'Retail';
      if(confirm(`Change customer type to ${newType}? This will affect future pricing for this customer.`)) {
          const updated = { ...customer, customer_type: newType };
          db.updateCustomer(updated);
          setCustomers(db.getCustomers());
      }
  };

  return (
    <div className="flex flex-col md:flex-row h-full gap-4 md:gap-6 relative">
      
      {/* LEFT PANE: Customer List */}
      <div className={`w-full md:w-1/3 flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden absolute md:relative inset-0 z-10 ${isMobileDetailsOpen ? 'hidden md:flex' : 'flex'}`}>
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
                    onClick={() => handleCustomerSelect(customer.id)}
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
                    <div className="text-right">
                         {customer.current_credit_balance > 0 && (
                             <div className="text-sm font-bold text-red-600 mb-1">₹{customer.current_credit_balance.toFixed(0)}</div>
                         )}
                         {customer.customer_type === 'Wholesale' && (
                             <div className="text-[10px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full inline-block font-bold">Trade</div>
                         )}
                    </div>
                </button>
            ))}
            {filteredCustomers.length === 0 && (
                <div className="p-8 text-center text-slate-400 text-sm">No customers found.</div>
            )}
        </div>
      </div>

      {/* RIGHT PANE: Customer Details */}
      <div className={`flex-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col absolute md:relative inset-0 z-20 ${isMobileDetailsOpen ? 'flex' : 'hidden md:flex'}`}>
          {selectedCustomer ? (
              <>
                 {/* Mobile Header: Back Button */}
                 <div className="md:hidden p-3 border-b bg-slate-50 flex items-center gap-2">
                     <button onClick={handleBackToList} className="p-2 hover:bg-slate-200 rounded-lg">
                         <ChevronLeft className="w-5 h-5 text-slate-600"/>
                     </button>
                     <span className="font-bold text-slate-700">Back to List</span>
                 </div>

                 {/* Profile Header */}
                 <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start bg-slate-50/50 gap-4">
                    <div className="flex gap-4">
                        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-2xl font-bold shrink-0">
                            {selectedCustomer.name.charAt(0)}
                        </div>
                        <div>
                            <h1 className="text-xl md:text-2xl font-bold text-slate-800 leading-tight">{selectedCustomer.name}</h1>
                            <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-4 mt-1 text-slate-500 text-sm">
                                <span className="flex items-center"><Phone className="w-4 h-4 mr-1"/> {selectedCustomer.phone_number}</span>
                                <span className="flex items-center"><MapPin className="w-4 h-4 mr-1"/> {selectedCustomer.address || 'No Address'}</span>
                            </div>
                            <div className="flex gap-2 mt-2">
                                {selectedCustomer.gstin && <span className="text-xs bg-slate-200 px-2 py-1 rounded text-slate-600 font-bold">GSTIN: {selectedCustomer.gstin}</span>}
                                <button 
                                    onClick={() => toggleCustomerType(selectedCustomer)}
                                    className={`text-xs px-2 py-1 rounded font-bold flex items-center transition-colors ${
                                        selectedCustomer.customer_type === 'Wholesale' 
                                        ? 'bg-purple-100 text-purple-700 hover:bg-purple-200' 
                                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                                    }`}
                                    title="Click to toggle pricing tier"
                                >
                                    {selectedCustomer.customer_type === 'Wholesale' ? <Briefcase className="w-3 h-3 mr-1"/> : <User className="w-3 h-3 mr-1"/>}
                                    {selectedCustomer.customer_type} Customer
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    {/* Due Box */}
                    <div className="w-full md:w-auto bg-white border border-red-100 p-4 rounded-xl shadow-sm text-right">
                        <div className="text-xs text-slate-500 uppercase font-bold mb-1">Outstanding Due</div>
                        <div className="text-3xl font-extrabold text-red-600">₹{selectedCustomer.current_credit_balance.toFixed(2)}</div>
                        {selectedCustomer.current_credit_balance > 0 && (
                            <div className="flex gap-2 mt-2 justify-end">
                                <button 
                                    onClick={handleSendReminder}
                                    className="text-xs bg-green-500 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-green-600 flex items-center"
                                    title="Send WhatsApp Reminder"
                                >
                                    <MessageCircle className="w-3 h-3" />
                                </button>
                                <button 
                                    onClick={() => setIsPaymentModalOpen(true)}
                                    className="text-xs bg-red-600 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-red-700 flex items-center"
                                >
                                    <CheckCircle className="w-3 h-3 mr-1" /> Settle
                                </button>
                            </div>
                        )}
                    </div>
                 </div>

                 {/* Stats Row */}
                 <div className="grid grid-cols-3 divide-x border-b border-slate-100 bg-white">
                     <div className="p-4 text-center">
                         <div className="text-xs text-slate-400 uppercase font-bold">Orders</div>
                         <div className="text-xl font-bold text-slate-800">{customerSales.length}</div>
                     </div>
                     <div className="p-4 text-center">
                         <div className="text-xs text-slate-400 uppercase font-bold">Total Spent</div>
                         <div className="text-xl font-bold text-blue-600">
                             ₹{customerSales.reduce((acc, s) => acc + s.total_amount, 0).toLocaleString()}
                         </div>
                     </div>
                     <div className="p-4 text-center">
                         <div className="text-xs text-slate-400 uppercase font-bold">Last Visit</div>
                         <div className="text-sm font-medium text-slate-800 mt-1">
                             {customerSales.length > 0 
                                ? new Date(customerSales[0].date).toLocaleDateString() 
                                : '-'}
                         </div>
                     </div>
                 </div>

                 {/* Sales History */}
                 <div className="flex-1 overflow-auto bg-slate-50/30">
                     <div className="p-4 bg-slate-50 text-xs font-bold text-slate-500 uppercase border-b">Purchase History</div>
                     <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[600px]">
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
                 </div>
              </>
          ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                  <User className="w-16 h-16 mb-4 opacity-20" />
                  <p className="font-bold">No Customer Selected</p>
                  <p className="text-sm">Select a customer from the list to view details.</p>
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
                      <button onClick={() => setIsPaymentModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded