import { Sale, Quotation, Customer, SaleItem } from '../types';

export const openWhatsApp = (phoneNumber: string, message: string) => {
  if (!phoneNumber || phoneNumber === '0000000000') {
      alert("Invalid phone number for WhatsApp.");
      return;
  }

  // Clean phone number: remove non-digits
  let cleanPhone = phoneNumber.replace(/\D/g, '');
  
  // Default to India (+91) if 10 digits
  if (cleanPhone.length === 10) {
    cleanPhone = `91${cleanPhone}`;
  }

  const encodedMessage = encodeURIComponent(message);
  const url = `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
  window.open(url, '_blank');
};

export const generateInvoiceMessage = (sale: Sale, items: SaleItem[] | undefined) => {
  const date = new Date(sale.date).toLocaleDateString('en-IN');
  let msg = `*INVOICE FROM AP TRADERS*\n`;
  msg += `Inv No: #${sale.id.toString().slice(-6)}\n`;
  msg += `Date: ${date}\n`;
  msg += `Customer: ${sale.customer_name}\n`;
  msg += `--------------------------------\n`;
  
  if (items) {
    items.forEach(item => {
      msg += `${item.product_name || 'Item'} x ${item.quantity} = ₹${item.total_amount.toFixed(0)}\n`;
    });
  }
  
  msg += `--------------------------------\n`;
  msg += `*GRAND TOTAL: ₹${sale.total_amount.toFixed(2)}*\n`;
  
  if (sale.balance_due > 0) {
      msg += `Paid: ₹${(sale.total_amount - sale.balance_due).toFixed(2)}\n`;
      msg += `*Balance Due: ₹${sale.balance_due.toFixed(2)}*\n`;
  }
  
  msg += `\nThank you for your business!`;
  return msg;
};

export const generateQuoteMessage = (quote: Quotation) => {
    const date = new Date(quote.date).toLocaleDateString('en-IN');
    let msg = `*ESTIMATE / QUOTE*\n`;
    msg += `AP Traders - Hyderabad\n`;
    msg += `Ref: QT-${quote.id.toString().slice(-6)}\n`;
    msg += `Date: ${date}\n`;
    msg += `For: ${quote.customer_name}\n`;
    msg += `--------------------------------\n`;
    
    quote.items.forEach(item => {
        msg += `${item.name} x ${item.cartQuantity} = ₹${(item.sell_price * item.cartQuantity).toFixed(0)}\n`;
    });
    
    msg += `--------------------------------\n`;
    msg += `*TOTAL ESTIMATE: ₹${quote.total_amount.toFixed(2)}*\n`;
    msg += `\nPrices subject to change. Valid for 7 days.`;
    return msg;
};

export const generatePaymentReminderMessage = (customer: Customer) => {
    return `Hello ${customer.name},\n\nThis is a gentle reminder from *AP Traders* regarding your pending balance.\n\n*Outstanding Due: ₹${customer.current_credit_balance.toFixed(2)}*\n\nPlease arrange to pay at your earliest convenience.\n\nThank you!`;
};