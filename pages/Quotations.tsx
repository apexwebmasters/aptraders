
import React, { useState, useEffect } from 'react';
import { db } from '../services/mockDb';
import { Quotation, CartItem } from '../types';
import { Search, Printer, Trash2, ShoppingCart, Calendar, ClipboardList, MessageCircle } from 'lucide-react';
import { printQuote } from '../services/printService';
import { generateQuoteMessage, openWhatsApp } from '../services/whatsappService';

interface QuotationsProps {
  onLoadQuote: (quote: Quotation) => void;
}

export const Quotations: React.FC<QuotationsProps> = ({ onLoadQuote }) => {
  const [quotes, setQuotes] = useState<Quotation[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setQuotes(db.getQuotations());
  };

  const handleDelete = (id: number) => {
      if(confirm("Are you sure you want to delete this quote?")) {
          db.deleteQuotation(id);
          refreshData();
      }
  };

  const handlePrint = (quote: Quotation) => {
      printQuote(quote.items, quote.customer_name, quote.id);
  };

  const handleWhatsApp = (quote: Quotation) => {
      const customer = db.getCustomerById(quote.customer_id);
      if (!customer) return;
      
      const message = generateQuoteMessage(quote);
      openWhatsApp(customer.phone_number, message);
  };

  const filteredQuotes = quotes.filter(q => 
    q.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    q.id.toString().includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
               <ClipboardList className="w-6 h-6 text-blue-600"/> Quotations / Estimates
           </h2>
           <p className="text-slate-500 text-sm">Manage saved estimates and convert them to sales</p>
        </div>
        <div className="relative w-full md:w-auto">
             <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
             <input 
                type="text" 
                placeholder="Search Quote # or Customer"
                className="w-full md:w-64 pl-9 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
             />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
                <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">Date</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">Quote #</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">Customer</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">Items</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Amount</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {filteredQuotes.map((quote) => (
                        <tr key={quote.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-4 text-sm text-slate-600">
                                <div className="flex items-center gap-2">
                                    <Calendar className="w-3 h-3 text-slate-400" />
                                    <div>{new Date(quote.date).toLocaleDateString()}</div>
                                </div>
                            </td>
                            <td className="p-4 font-mono text-sm font-medium text-slate-600">
                                QT-{quote.id.toString().slice(-6)}
                            </td>
                            <td className="p-4 font-medium text-slate-800">
                                {quote.customer_name}
                            </td>
                            <td className="p-4 text-center text-sm text-slate-600">
                                {quote.items.length}
                            </td>
                            <td className="p-4 text-right font-bold text-slate-800">
                                ₹{quote.total_amount.toFixed(2)}
                            </td>
                            <td className="p-4 text-center">
                                <div className="flex justify-center gap-2">
                                    <button 
                                        onClick={() => onLoadQuote(quote)}
                                        className="text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1"
                                        title="Load to POS"
                                    >
                                        <ShoppingCart className="w-3 h-3"/> To Cart
                                    </button>
                                    <button 
                                        onClick={() => handleWhatsApp(quote)}
                                        className="p-2 text-green-600 hover:bg-green-50 rounded border border-green-200" 
                                        title="Send on WhatsApp"
                                    >
                                        <MessageCircle className="w-4 h-4" />
                                    </button>
                                    <button 
                                        onClick={() => handlePrint(quote)}
                                        className="p-2 text-slate-600 hover:bg-slate-100 rounded border border-slate-200" 
                                        title="Print"
                                    >
                                        <Printer className="w-4 h-4" />
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(quote.id)}
                                        className="p-2 text-red-600 hover:bg-red-50 rounded border border-red-200" 
                                        title="Delete"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    {filteredQuotes.length === 0 && (
                        <tr>
                            <td colSpan={6} className="p-12 text-center text-slate-400">
                                <ClipboardList className="w-12 h-12 mx-auto mb-2 opacity-20"/>
                                No quotations found. Create one from the POS screen.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};
