
import { CartItem } from '../types';
import { db } from './mockDb';

export const printQuote = (cart: CartItem[], customerName: string, quoteId?: number) => {
  const settings = db.getSettings();
  const date = new Date().toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  const subtotal = cart.reduce((sum, item) => sum + (item.sell_price * item.cartQuantity), 0);
  const taxTotal = cart.reduce((sum, item) => {
    const base = (item.sell_price * item.cartQuantity) / (1 + item.gst_rate / 100);
    return sum + ((item.sell_price * item.cartQuantity) - base);
  }, 0);
  
  const total = subtotal; 
  const totalExclTax = total - taxTotal;

  const refNo = quoteId ? `QT-${quoteId.toString().slice(-6)}` : `EST-${Date.now().toString().slice(-6)}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Quote - ${settings.storeName}</title>
      <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 20px; color: #333; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #eee; padding-bottom: 20px; }
        .header h1 { margin: 0; color: #2563eb; }
        .header p { margin: 5px 0; font-size: 14px; color: #666; }
        .meta { display: flex; justify-content: space-between; margin-bottom: 20px; }
        .meta-box { background: #f8fafc; padding: 15px; border-radius: 8px; width: 45%; }
        .meta-title { font-size: 12px; text-transform: uppercase; color: #64748b; font-weight: bold; display: block; margin-bottom: 5px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 30px; font-size: 14px; }
        th { text-align: left; padding: 12px; background: #f1f5f9; border-bottom: 1px solid #e2e8f0; font-weight: 600; }
        td { padding: 12px; border-bottom: 1px solid #e2e8f0; }
        .text-right { text-align: right; }
        .total-section { float: right; width: 300px; }
        .total-row { display: flex; justify-content: space-between; padding: 5px 0; }
        .grand-total { font-size: 18px; font-weight: bold; border-top: 2px solid #333; padding-top: 10px; margin-top: 5px; }
        .footer { clear: both; margin-top: 50px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #eee; padding-top: 20px; }
        .tag { font-size: 10px; background: #e2e8f0; padding: 2px 4px; border-radius: 4px; margin-left: 5px; }
        @media print {
            .no-print { display: none; }
            body { padding: 0; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>${settings.storeName} - Estimate/Quote</h1>
        <p>${settings.storeAddress}</p>
        <p>Phone: ${settings.storePhone}</p>
      </div>

      <div class="meta">
        <div class="meta-box">
          <span class="meta-title">Bill To</span>
          <strong>${customerName || 'Walk-in Customer'}</strong>
        </div>
        <div class="meta-box">
          <span class="meta-title">Quote Details</span>
          <div>Date: ${date}</div>
          <div>Ref: ${refNo}</div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th style="width: 5%">#</th>
            <th style="width: 50%">Item Description</th>
            <th style="width: 15%" class="text-right">Price</th>
            <th style="width: 15%" class="text-right">Qty</th>
            <th style="width: 15%" class="text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          ${cart.map((item, index) => `
            <tr>
              <td>${index + 1}</td>
              <td>
                ${item.name}
                <span class="tag">${item.unit_type}</span>
              </td>
              <td class="text-right">₹${item.sell_price}</td>
              <td class="text-right">${item.cartQuantity}</td>
              <td class="text-right">₹${(item.sell_price * item.cartQuantity).toFixed(2)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="total-section">
        <div class="total-row">
          <span>Subtotal (Excl. Tax):</span>
          <span>₹${totalExclTax.toFixed(2)}</span>
        </div>
        <div class="total-row">
          <span>GST (Included):</span>
          <span>₹${taxTotal.toFixed(2)}</span>
        </div>
        <div class="total-row grand-total">
          <span>Grand Total:</span>
          <span>₹${total.toFixed(2)}</span>
        </div>
      </div>

      <div class="footer">
        <p><strong>Terms & Conditions:</strong></p>
        <p>1. Valid for 7 days from the date of issue.</p>
        <p>2. Subject to stock availability.</p>
        <p>3. This is a computer-generated estimate, not a tax invoice.</p>
      </div>

      <script>
        window.onload = function() { window.print(); }
      </script>
    </body>
    </html>
  `;

  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
  }
};
