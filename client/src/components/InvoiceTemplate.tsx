import React from 'react';
import { Sale, SaleItem } from '../types';

interface InvoiceTemplateProps {
  sale: Sale;
  items: SaleItem[]; // Pass separately if Sale object isn't fully hydrated yet, or use sale.items
  ref: React.Ref<HTMLDivElement>;
}

export const InvoiceTemplate = React.forwardRef<HTMLDivElement, InvoiceTemplateProps>(({ sale, items }, ref) => {
  if (!sale) return null;

  return (
    <div ref={ref} className="bg-white p-8 max-w-2xl mx-auto text-sm text-slate-800 print:w-full print:max-w-none">
      {/* Header */}
      <div className="flex justify-between items-start border-b-2 border-slate-800 pb-4 mb-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight uppercase">AP Traders</h1>
          <p className="font-semibold">Hardware & Paints</p>
          <p>Guddimalkapur, Hyderabad</p>
          <p>Telangana, 500028</p>
          <p className="mt-1 font-bold">Ph: 99852 76969</p>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-bold text-slate-400 uppercase">Tax Invoice</h2>
          <p>Inv No: <span className="font-mono font-bold">#{sale.id.toString().slice(-6)}</span></p>
          <p>Date: {new Date(sale.date).toLocaleDateString()}</p>
        </div>
      </div>

      {/* Customer Info */}
      <div className="mb-6 bg-slate-50 p-3 rounded border border-slate-100">
        <p className="text-xs text-slate-500 uppercase font-bold">Bill To:</p>
        <p className="text-lg font-bold">{sale.customer_name}</p>
      </div>

      {/* Table */}
      <table className="w-full text-left border-collapse mb-6">
        <thead>
          <tr className="border-b-2 border-slate-800">
            <th className="py-2 text-xs uppercase font-bold">Item Name</th>
            <th className="py-2 text-xs uppercase font-bold text-center">HSN</th>
            <th className="py-2 text-xs uppercase font-bold text-right">Qty</th>
            <th className="py-2 text-xs uppercase font-bold text-right">Rate</th>
            <th className="py-2 text-xs uppercase font-bold text-right">Taxable</th>
            <th className="py-2 text-xs uppercase font-bold text-right">GST %</th>
            <th className="py-2 text-xs uppercase font-bold text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => (
            <tr key={idx} className="border-b border-slate-200">
              <td className="py-2 font-medium">{item.product_name || `Item #${item.product_id}`}</td>
              <td className="py-2 text-center text-xs">{item.hsn_code || '-'}</td>
              <td className="py-2 text-right">{item.quantity}</td>
              <td className="py-2 text-right">{(item.taxable_amount / item.quantity).toFixed(2)}</td>
              <td className="py-2 text-right">{item.taxable_amount.toFixed(2)}</td>
              <td className="py-2 text-right text-xs">{item.gst_rate}%</td>
              <td className="py-2 text-right font-bold">{item.total_amount.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals Section */}
      <div className="flex justify-end mb-8">
        <div className="w-1/2 space-y-2">
          <div className="flex justify-between text-xs">
            <span>Total Taxable Value:</span>
            <span>₹{(sale.total_amount - sale.gst_total).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span>CGST Amount:</span>
            <span>₹{sale.cgst_total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xs border-b border-slate-300 pb-2">
            <span>SGST Amount:</span>
            <span>₹{sale.sgst_total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xl font-extrabold border-b-2 border-slate-800 pb-1">
            <span>Grand Total:</span>
            <span>₹{sale.total_amount.toFixed(2)}</span>
          </div>
          
          {/* Payment Breakdown */}
          <div className="flex justify-between text-sm mt-2 pt-2 border-t border-slate-200">
             <span>Payment Status:</span>
             <span className="uppercase font-bold">{sale.payment_status}</span>
          </div>
          <div className="flex justify-between text-sm">
             <span>Amount Paid:</span>
             <span>₹{(sale.total_amount - sale.balance_due).toFixed(2)}</span>
          </div>
          {sale.balance_due > 0 && (
             <div className="flex justify-between text-base font-bold text-red-600 mt-1">
               <span>Balance Due:</span>
               <span>₹{sale.balance_due.toFixed(2)}</span>
             </div>
          )}

          <div className="text-right text-[10px] text-slate-500 uppercase mt-1">
            (Inclusive of all taxes)
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center pt-8 border-t border-slate-200">
        <p className="font-bold text-slate-800">Thank you for your business!</p>
        <p className="text-xs text-slate-500 mt-1">Goods once sold will not be taken back.</p>
      </div>
    </div>
  );
});

InvoiceTemplate.displayName = 'InvoiceTemplate';