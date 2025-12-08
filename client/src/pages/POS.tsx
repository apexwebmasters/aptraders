import React, { useState, useEffect, useRef } from 'react';
import { Search, Trash2, Printer, CreditCard, ShoppingCart, AlertCircle, FileText, User, Plus, X, RefreshCw, Wallet, ExternalLink } from 'lucide-react';
import { db } from '../services/mockDb';
import { Product, CartItem, Brand, Customer, Sale } from '../types';
import { InvoiceTemplate } from '../components/InvoiceTemplate';
import { printQuote } from '../services/printService';

interface POSProps {
  onViewCustomer?: (customerId: number) => void;
}

export const POS: React.FC<POSProps> = ({ onViewCustomer }) => {
  // --- Product & Cart State ---
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  
  // --- Customer State ---
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [searchResults, setSearchResults] = useState<Customer[]>([]);
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', address: '' });

  // --- Payment Modal State ---
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentType, setPaymentType] = useState<'Paid' | 'Credit' | 'Partial'>('Paid');
  const [partialAmountInput, setPartialAmountInput] = useState('');

  // --- Receipt / Invoice Modal State ---
  const [receipt, setReceipt] = useState<Sale | null>(null); 
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const invoiceRef = useRef<HTMLDivElement>(null);

  // --- UI State ---
  const [statusMsg, setStatusMsg] = useState<{type: 'success'|'error'|'info', text: string} | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setProducts(db.getProducts());
    setBrands(db.getBrands());
    
    if (!selectedCustomer) {
        const walkIn = db.getCustomerById(1);
        if (walkIn) setSelectedCustomer(walkIn);
    }
    searchInputRef.current?.focus();
  };

  // ==========================================
  // CUSTOMER HANDLING
  // ==========================================
  const handleCustomerSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomerSearch(val);
    if (val.length > 0) setSearchResults(db.searchCustomers(val));
    else setSearchResults([]);
  };

  const selectCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setCustomerSearch('');
    setSearchResults([]);
  };

  const handleAddCustomer = () => {
      if (!newCustomer.name || !newCustomer.phone) {
          alert("Name and Phone are required");
          return;
      }
      const created = db.createCustomer({
          name: newCustomer.name,
          phone_number: newCustomer.phone,
          address: newCustomer.address,
      });
      setSelectedCustomer(created);
      setShowAddCustomerModal(false);
      setNewCustomer({ name: '', phone: '', address: '' });
      setStatusMsg({ type: 'success', text: 'Customer Added Successfully' });
      setTimeout(() => setStatusMsg(null), 3000);
  };

  // ==========================================
  // CART & STOCK LOGIC
  // ==========================================
  const filteredProducts = query ? db.searchProducts(query) : products;
  const getBrandName = (brandId: number) => brands.find(b => b.id === brandId)?.name || 'Unknown';

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.cartQuantity + 1 > product.stock_quantity) {
             setStatusMsg({ type: 'error', text: `Insufficient stock! Only ${product.stock_quantity} available.` });
             return prev;
        }
        return prev.map(item => item.id === product.id ? { ...item, cartQuantity: item.cartQuantity + 1 } : item);
      }
      if (product.stock_quantity < 1) {
          setStatusMsg({ type: 'error', text: `Product "${product.name}" is out of stock.` });
          return prev;
      }
      return [...prev, { ...product, cartQuantity: 1 }];
    });
    setQuery('');
    searchInputRef.current?.focus();
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.cartQuantity + delta;
        if (newQty > item.stock_quantity) {
             setStatusMsg({ type: 'error', text: `Max stock reached for ${item.name}` });
             return item;
        }
        return newQty > 0 ? { ...item, cartQuantity: newQty } : item;
      }
      return item;
    }));
  };

  const updateManualQuantity = (id: number, val: string) => {
    const qty = parseFloat(val);
    if (isNaN(qty) || qty < 0) return;
    const item = cart.find(c => c.id === id);
    if (item && qty > item.stock_quantity) {
        setStatusMsg({ type: 'error', text: `Max stock reached for ${item.name}` });
        return;
    }
    setCart(prev => prev.map(item => item.id === id ? { ...item, cartQuantity: qty } : item));
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.sell_price * item.cartQuantity), 0);
  const estimatedTax = cart.reduce((sum, item) => {
      const base = (item.sell_price * item.cartQuantity) / (1 + item.gst_rate/100);
      return sum + ((item.sell_price * item.cartQuantity) - base);
  }, 0);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && query) {
      const scannedProduct = products.find(p => p.barcode === query);
      if (scannedProduct) addToCart(scannedProduct);
    }
  };

  // ==========================================
  // SALE & PAYMENT LOGIC
  // ==========================================

  // Step 1: Open Payment Modal
  const handleInitiatePayment = () => {
    if (cart.length === 0) return;
    setPaymentType('Paid');
    setPartialAmountInput(cartTotal.toFixed(0)); // Default to full amount
    setShowPaymentModal(true);
  };

  // Step 2: Confirm Payment & Create Sale
  const handleConfirmSale = async () => {
    setStatusMsg(null);

    // Validate Credit/Partial for Walk-in
    if (paymentType !== 'Paid') {
       if (!selectedCustomer || selectedCustomer.id === 1) {
           alert("Credit/Partial sales are not allowed for Walk-in customers. Please add a customer.");
           return;
       }
    }

    // Determine Amount Paid
    let finalAmountPaid = 0;
    if (paymentType === 'Paid') {
        finalAmountPaid = cartTotal;
    } else if (paymentType === 'Credit') {
        finalAmountPaid = 0;
    } else {
        finalAmountPaid = parseFloat(partialAmountInput);
        if (isNaN(finalAmountPaid) || finalAmountPaid < 0 || finalAmountPaid > cartTotal) {
            alert("Invalid Partial Amount");
            return;
        }
    }

    try {
        const sale = await db.createSale(
            { id: selectedCustomer?.id || 1 }, 
            cart.map(c => ({ product: c, quantity: c.cartQuantity })),
            paymentType,
            finalAmountPaid
        );
        
        setReceipt(sale);
        setCart([]);
        setProducts(db.getProducts()); // Update stock UI
        
        setShowPaymentModal(false);
        setShowInvoiceModal(true); // Show Receipt
        setStatusMsg({ type: 'success', text: 'Sale Completed Successfully' });

    } catch (error: any) {
        setStatusMsg({ type: 'error', text: error.message });
    }
  };

  const handleGenerateQuote = () => {
    if (cart.length === 0) return;
    printQuote(cart, selectedCustomer?.name || 'Walk-in Customer');
    setStatusMsg({ type: 'info', text: 'Quote Sent to Printer' });
  };

  // --- Modal Helpers ---
  const handlePrint = () => {
      const printContent = invoiceRef.current;
      if (printContent) {
          const originalContents = document.body.innerHTML;
          document.body.innerHTML = printContent.outerHTML;
          window.print();
          document.body.innerHTML = originalContents;
          window.location.reload(); 
      }
  };

  const handleCloseInvoiceModal = () => {
      setShowInvoiceModal(false);
      setReceipt(null);
      if (cart.length === 0) {
          const walkIn = db.getCustomerById(1);
          if (walkIn) setSelectedCustomer(walkIn);
      }
  };

  // Calc Logic for Payment Modal UI
  const modalBalanceDue = paymentType === 'Paid' ? 0 
    : paymentType === 'Credit' ? cartTotal 
    : Math.max(0, cartTotal - (parseFloat(partialAmountInput) || 0));

  return (
    <div className="flex flex-col md:flex-row h-full gap-4 relative">
      {/* LEFT PANEL: Product Grid */}
      <div className="flex-1 flex flex-col gap-4 min-h-0">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
          <div className="relative">
            <Search className="absolute left-3 top-3.5 text-slate-400 w-5 h-5" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Scan Barcode or Search..."
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all font-medium text-lg"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-white rounded-xl shadow-sm border border-slate-200 p-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map(product => {
                const isLowStock = product.stock_quantity <= product.low_stock_threshold;
                return (
                  <button
                    key={product.id}
                    onClick={() => addToCart(product)}
                    className={`flex flex-col p-4 rounded-lg border text-left transition-all hover:shadow-md relative overflow-hidden ${
                      isLowStock ? 'border-red-200 bg-red-50' : 'border-slate-100 bg-white hover:bg-blue-50'
                    }`}
                  >
                    <div className="flex justify-between items-start w-full mb-1">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-200 rounded text-slate-600 uppercase tracking-wide">
                            {getBrandName(product.brand_id)}
                        </span>
                        {isLowStock && <span className="text-[10px] font-bold text-white bg-red-500 px-1.5 py-0.5 rounded-full">Low</span>}
                    </div>
                    <h3 className="font-semibold text-slate-800 line-clamp-2 leading-tight mb-2 h-10 text-sm">{product.name}</h3>
                    <div className="mt-auto flex justify-between items-end w-full">
                        <div className="text-xs text-slate-500">Stock: <span className={isLowStock ? 'text-red-600 font-bold' : ''}>{product.stock_quantity}</span></div>
                        <div className="text-lg font-bold text-blue-600">₹{product.sell_price}</div>
                    </div>
                  </button>
                );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT PANEL: Cart */}
      <div className="w-full md:w-[450px] flex flex-col bg-white rounded-xl shadow-lg border border-slate-200 h-full">
        {/* Customer Header */}
        <div className="p-4 border-b border-slate-100 bg-slate-50 rounded-t-xl space-y-3">
          <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg p-3 shadow-sm">
            <div className="flex items-center gap-3">
               <div className="bg-blue-100 p-2 rounded-full text-blue-600"><User className="w-5 h-5" /></div>
               <div>
                   <div className="font-bold text-slate-800 text-sm">{selectedCustomer?.name}</div>
                   <div className="text-xs text-slate-500">{selectedCustomer?.phone_number}</div>
               </div>
            </div>
            <div className="text-right">
                <div className="text-[10px] uppercase text-slate-400 font-bold mb-1">Credit Due</div>
                <div className="flex items-center justify-end gap-2">
                    <span className={`font-bold ${selectedCustomer?.current_credit_balance && selectedCustomer.current_credit_balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        ₹{selectedCustomer?.current_credit_balance.toFixed(0)}
                    </span>
                    {selectedCustomer?.id !== 1 && (
                        <button 
                            onClick={() => onViewCustomer && selectedCustomer && onViewCustomer(selectedCustomer.id)}
                            className="p-1 hover:bg-slate-100 rounded text-blue-600" title="View History"
                        >
                            <ExternalLink className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>
          </div>
          <div className="relative">
             <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
             <div className="flex gap-2">
                 <input 
                    type="text" 
                    value={customerSearch}
                    onChange={handleCustomerSearch}
                    className="flex-1 pl-9 pr-3 py-2 text-sm border border-slate-300 rounded"
                    placeholder="Search Phone or Name..."
                 />
                 <button onClick={() => setShowAddCustomerModal(true)} className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700"><Plus className="w-5 h-5" /></button>
             </div>
             {searchResults.length > 0 && (
                 <div className="absolute top-full left-0 right-12 mt-1 bg-white border border-slate-200 rounded shadow-lg z-10 max-h-48 overflow-y-auto">
                     {searchResults.map(c => (
                         <button key={c.id} onClick={() => selectCustomer(c)} className="w-full text-left px-3 py-2 hover:bg-slate-50 border-b text-sm">
                             <div className="font-medium">{c.name}</div>
                         </button>
                     ))}
                 </div>
             )}
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-2">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
              <ShoppingCart className="w-12 h-12 mb-2" />
              <p>Ready to Scan</p>
            </div>
          ) : (
            <div className="space-y-1">
              {cart.map(item => (
                <div key={item.id} className="grid grid-cols-12 gap-2 items-center p-2 rounded hover:bg-slate-50 border-b border-slate-50 text-sm">
                  <div className="col-span-5 font-medium truncate">{item.name}</div>
                  <div className="col-span-3 flex items-center justify-center">
                      <button onClick={() => updateQuantity(item.id, -1)} className="w-6 h-6 bg-slate-200 rounded-l hover:bg-slate-300">-</button>
                      <input type="number" value={item.cartQuantity} onChange={(e) => updateManualQuantity(item.id, e.target.value)} className="w-10 h-6 text-center border-y border-slate-200 text-xs" />
                      <button onClick={() => updateQuantity(item.id, 1)} className="w-6 h-6 bg-slate-200 rounded-r hover:bg-slate-300">+</button>
                  </div>
                  <div className="col-span-2 text-right">{item.sell_price}</div>
                  <div className="col-span-2 flex items-center justify-end gap-2">
                      <span className="font-bold">{(item.sell_price * item.cartQuantity).toFixed(0)}</span>
                      <button onClick={() => removeFromCart(item.id)} className="text-slate-300 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 rounded-b-xl">
            {statusMsg && (
                <div className={`mb-3 p-2 text-center text-sm rounded border ${statusMsg.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {statusMsg.text}
                </div>
            )}
            <div className="space-y-1 mb-4 text-sm text-slate-600">
                <div className="flex justify-between"><span>Subtotal (Excl. Tax)</span><span>₹{(cartTotal - estimatedTax).toFixed(2)}</span></div>
                <div className="flex justify-between"><span>GST (Included)</span><span>₹{estimatedTax.toFixed(2)}</span></div>
                <div className="flex justify-between text-xl font-bold text-slate-900 pt-2 border-t border-slate-200 mt-2">
                    <span>Grand Total</span><span>₹{cartTotal.toFixed(2)}</span>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
                <button onClick={handleGenerateQuote} disabled={cart.length === 0} className="flex items-center justify-center px-4 py-3 bg-white border border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-50"><FileText className="w-5 h-5 mr-2" />Quote</button>
                <button onClick={handleInitiatePayment} disabled={cart.length === 0} className="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg font-bold shadow-lg hover:bg-blue-700"><CreditCard className="w-5 h-5 mr-2" />Pay & Print</button>
            </div>
        </div>

        {/* --- PAYMENT MODAL --- */}
        {showPaymentModal && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
               <div className="bg-slate-800 text-white p-4 flex justify-between items-center">
                  <h3 className="font-bold flex items-center gap-2"><Wallet className="w-5 h-5"/> Payment Details</h3>
                  <button onClick={() => setShowPaymentModal(false)}><X className="w-5 h-5"/></button>
               </div>
               
               <div className="p-6 space-y-6">
                  {/* Amount Display */}
                  <div className="text-center">
                    <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Total Payable</div>
                    <div className="text-4xl font-extrabold text-slate-800">₹{cartTotal.toFixed(2)}</div>
                  </div>

                  {/* Payment Type Selection */}
                  <div className="grid grid-cols-3 gap-2">
                     <button 
                        onClick={() => setPaymentType('Paid')}
                        className={`py-2 text-sm font-bold rounded border ${paymentType === 'Paid' ? 'bg-green-600 text-white border-green-600' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                     >
                       Full Cash
                     </button>
                     <button 
                         onClick={() => setPaymentType('Partial')}
                         className={`py-2 text-sm font-bold rounded border ${paymentType === 'Partial' ? 'bg-yellow-500 text-white border-yellow-500' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                     >
                       Partial
                     </button>
                     <button 
                         onClick={() => setPaymentType('Credit')}
                         className={`py-2 text-sm font-bold rounded border ${paymentType === 'Credit' ? 'bg-red-500 text-white border-red-500' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                     >
                       Credit
                     </button>
                  </div>

                  {/* Dynamic Inputs */}
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-3">
                     {paymentType === 'Partial' && (
                       <div>
                          <label className="block text-xs font-bold text-slate-500 mb-1">Amount Received</label>
                          <div className="relative">
                            <span className="absolute left-3 top-2.5 text-slate-400 font-bold">₹</span>
                            <input 
                              type="number" 
                              autoFocus
                              className="w-full pl-8 pr-4 py-2 border rounded font-bold text-slate-800 focus:ring-2 focus:ring-yellow-500 outline-none"
                              value={partialAmountInput}
                              onChange={e => setPartialAmountInput(e.target.value)}
                            />
                          </div>
                       </div>
                     )}
                     
                     <div className="flex justify-between items-center pt-1">
                        <span className="text-sm font-semibold text-slate-600">Balance Due:</span>
                        <span className={`text-lg font-bold ${modalBalanceDue > 0 ? 'text-red-600' : 'text-green-600'}`}>
                          ₹{modalBalanceDue.toFixed(2)}
                        </span>
                     </div>
                  </div>
                  
                  {/* Warning for Credit Sales */}
                  {(paymentType === 'Credit' || paymentType === 'Partial') && selectedCustomer?.id === 1 && (
                      <div className="flex gap-2 p-3 bg-red-50 text-red-700 text-xs rounded border border-red-100 items-start">
                         <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                         <span>Walk-in customers cannot take credit. Please select a registered customer.</span>
                      </div>
                  )}

                  <button 
                    onClick={handleConfirmSale}
                    disabled={(paymentType !== 'Paid' && selectedCustomer?.id === 1)}
                    className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold shadow-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Confirm & Print
                  </button>
               </div>
            </div>
          </div>
        )}

        {/* Add Customer Modal */}
        {showAddCustomerModal && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm">
                    <div className="flex justify-between items-center p-4 border-b">
                        <h3 className="text-lg font-bold">New Customer</h3>
                        <button onClick={() => setShowAddCustomerModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
                    </div>
                    <div className="p-4 space-y-3">
                        <input type="text" placeholder="Name" value={newCustomer.name} onChange={e => setNewCustomer({...newCustomer, name: e.target.value})} className="w-full border rounded p-2 text-sm" />
                        <input type="text" placeholder="Phone" value={newCustomer.phone} onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})} className="w-full border rounded p-2 text-sm" />
                        <input type="text" placeholder="Address" value={newCustomer.address} onChange={e => setNewCustomer({...newCustomer, address: e.target.value})} className="w-full border rounded p-2 text-sm" />
                        <button onClick={handleAddCustomer} className="w-full bg-blue-600 text-white py-2 rounded font-bold mt-2">Save</button>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};