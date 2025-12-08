
import React, { useState, useEffect, useRef } from 'react';
import { Search, Trash2, Printer, CreditCard, ShoppingCart, AlertCircle, FileText, User, Plus, X, RefreshCw, Wallet, ExternalLink, PauseCircle, PlayCircle, Keyboard, Save, MessageCircle, Box, Zap, Briefcase, TrendingUp, ChevronRight, ChevronLeft } from 'lucide-react';
import { db } from '../services/mockDb';
import { Product, CartItem, Brand, Customer, Sale, HeldCart, UserRole } from '../types';
import { InvoiceTemplate } from '../components/InvoiceTemplate';
import { printQuote } from '../services/printService';
import { generateInvoiceMessage, openWhatsApp } from '../services/whatsappService';
import { Confetti } from '../components/Confetti'; // Import Confetti

interface POSProps {
  onViewCustomer?: (customerId: number) => void;
  initialData?: { customer: Customer, items: CartItem[] } | null;
  onClearInitialData?: () => void;
}

export const POS: React.FC<POSProps> = ({ onViewCustomer, initialData, onClearInitialData }) => {
  // --- Product & Cart State ---
  const [activeTab, setActiveTab] = useState<'search' | 'quick'>('search');
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [discount, setDiscount] = useState<number>(0); 
  const [pricingMode, setPricingMode] = useState<'Retail' | 'Wholesale'>('Retail');
  
  // --- Mobile State ---
  const [activeMobileTab, setActiveMobileTab] = useState<'products' | 'cart'>('products');
  
  // --- Held Carts State ---
  const [heldCarts, setHeldCarts] = useState<HeldCart[]>([]);
  const [showHeldCartsModal, setShowHeldCartsModal] = useState(false);

  // --- Customer State ---
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerSearch, setCustomerSearch] = useState('');
  const [searchResults, setSearchResults] = useState<Customer[]>([]);
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', address: '', type: 'Retail' });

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
  const [showConfetti, setShowConfetti] = useState(false); // Confetti State
  const searchInputRef = useRef<HTMLInputElement>(null);

  // --- Permissions ---
  const userJson = localStorage.getItem('ap_current_user');
  const currentUser = userJson ? JSON.parse(userJson) : null;
  const canSeeMargin = currentUser?.role !== UserRole.STAFF;

  useEffect(() => {
    loadData();
    const savedHeld = localStorage.getItem('ap_held_carts');
    if (savedHeld) setHeldCarts(JSON.parse(savedHeld));
  }, []);

  // Handle incoming initial data (e.g. from Quotations page)
  useEffect(() => {
    if (initialData) {
        setCart(initialData.items);
        setSelectedCustomer(initialData.customer);
        if(onClearInitialData) onClearInitialData();
        setStatusMsg({ type: 'info', text: 'Quote Loaded Successfully' });
        setActiveMobileTab('cart'); // Auto-switch to cart on mobile
    }
  }, [initialData]);

  // Update Pricing Mode based on Customer
  useEffect(() => {
      if (selectedCustomer) {
          setPricingMode(selectedCustomer.customer_type as 'Retail' | 'Wholesale');
      }
  }, [selectedCustomer]);

  // Update Cart Prices when Pricing Mode Changes
  useEffect(() => {
      setCart(prevCart => prevCart.map(item => ({
          ...item,
          applied_price: pricingMode === 'Wholesale' ? (item.wholesale_price || item.sell_price) : item.sell_price
      })));
  }, [pricingMode]);

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'F2') {
            e.preventDefault();
            setActiveTab('search');
            setActiveMobileTab('products');
            searchInputRef.current?.focus();
        }
        if (e.key === 'F9') {
            e.preventDefault();
            if (cart.length > 0 && !showPaymentModal && !showInvoiceModal) {
                handleInitiatePayment();
            }
        }
        if (e.key === 'F4') {
            e.preventDefault();
            if (cart.length > 0) handleHoldCart();
        }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [cart, showPaymentModal, showInvoiceModal]);

  const loadData = () => {
    setProducts(db.getProducts());
    setBrands(db.getBrands());
    
    if (!selectedCustomer) {
        const walkIn = db.getCustomerById(1);
        if (walkIn) setSelectedCustomer(walkIn);
    }
    // Only auto-focus on desktop to prevent keyboard popping up on mobile
    if (window.innerWidth > 768) {
        searchInputRef.current?.focus();
    }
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
          customer_type: newCustomer.type as any
      });
      setSelectedCustomer(created);
      setShowAddCustomerModal(false);
      setNewCustomer({ name: '', phone: '', address: '', type: 'Retail' });
      setStatusMsg({ type: 'success', text: 'Customer Added Successfully' });
      setTimeout(() => setStatusMsg(null), 3000);
  };

  // ==========================================
  // CART & STOCK LOGIC
  // ==========================================
  const filteredProducts = query ? db.searchProducts(query) : products;
  const quickKeyProducts = products.filter(p => p.is_quick_key);
  const getBrandName = (brandId: number) => brands.find(b => b.id === brandId)?.name || 'Unknown';

  const addToCart = (product: Product) => {
    if (statusMsg?.type === 'success') setStatusMsg(null);

    const priceToUse = pricingMode === 'Wholesale' ? (product.wholesale_price || product.sell_price) : product.sell_price;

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
      return [...prev, { ...product, cartQuantity: 1, applied_price: priceToUse }];
    });
    setQuery('');
    if(activeTab === 'search' && window.innerWidth > 768) searchInputRef.current?.focus();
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

  const updateItemPrice = (id: number, val: string) => {
      // Allow manual price override
      const price = parseFloat(val);
      if(isNaN(price) || price < 0) return;
      setCart(prev => prev.map(item => item.id === id ? { ...item, applied_price: price } : item));
  }

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const cartSubTotal = cart.reduce((sum, item) => sum + (item.applied_price * item.cartQuantity), 0);
  const totalCostPrice = cart.reduce((sum, item) => sum + (item.buy_price * item.cartQuantity), 0);
  const finalCartTotal = Math.max(0, cartSubTotal - discount);
  const estimatedProfit = finalCartTotal - totalCostPrice;
  const marginPercent = finalCartTotal > 0 ? (estimatedProfit / finalCartTotal) * 100 : 0;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && query) {
      const scannedProduct = products.find(p => p.barcode === query);
      if (scannedProduct) addToCart(scannedProduct);
    }
  };

  // ==========================================
  // HOLD / PARK CART
  // ==========================================
  const handleHoldCart = () => {
    if (cart.length === 0) return;
    const note = prompt("Enter a reference name (e.g. 'Plumber Raju'):", selectedCustomer?.name || "Customer");
    if (note === null) return; 

    const newHeldCart: HeldCart = {
        id: Date.now(),
        customer: selectedCustomer,
        items: [...cart],
        timestamp: new Date().toISOString(),
        note: note || 'Unspecified'
    };

    const updatedHeldCarts = [newHeldCart, ...heldCarts];
    setHeldCarts(updatedHeldCarts);
    localStorage.setItem('ap_held_carts', JSON.stringify(updatedHeldCarts));

    setCart([]);
    setDiscount(0);
    const walkIn = db.getCustomerById(1);
    if (walkIn) setSelectedCustomer(walkIn);
    setStatusMsg({ type: 'info', text: 'Cart on Hold (F4)' });
  };

  const handleRecallCart = (heldCart: HeldCart) => {
      if (cart.length > 0) {
          if (!confirm("Current cart is not empty. Overwrite?")) return;
      }
      setCart(heldCart.items);
      if (heldCart.customer) setSelectedCustomer(heldCart.customer);
      
      const updated = heldCarts.filter(h => h.id !== heldCart.id);
      setHeldCarts(updated);
      localStorage.setItem('ap_held_carts', JSON.stringify(updated));
      setShowHeldCartsModal(false);
      setActiveMobileTab('cart');
  };

  const deleteHeldCart = (id: number) => {
      const updated = heldCarts.filter(h => h.id !== id);
      setHeldCarts(updated);
      localStorage.setItem('ap_held_carts', JSON.stringify(updated));
  }

  // ==========================================
  // QUOTE SAVING
  // ==========================================
  const handleSaveAndPrintQuote = () => {
      if(cart.length === 0) return;
      
      // 1. Save to MockDB
      const quote = db.createQuotation({
          customer_id: selectedCustomer?.id || 1,
          items: cart
      });

      // 2. Print
      printQuote(cart, selectedCustomer?.name || 'Walk-in', quote.id);

      // 3. Clear UI
      setCart([]);
      setDiscount(0);
      setStatusMsg({ type: 'success', text: `Quote Saved & Sent to Printer (Ref: QT-${quote.id.toString().slice(-6)})` });
      setTimeout(() => setStatusMsg(null), 4000);
  };

  // ==========================================
  // SALE & PAYMENT LOGIC
  // ==========================================
  const handleInitiatePayment = () => {
    if (cart.length === 0) return;
    setPaymentType('Paid');
    setPartialAmountInput(finalCartTotal.toFixed(0)); 
    setShowPaymentModal(true);
  };

  const handleConfirmSale = async () => {
    setStatusMsg(null);

    if (paymentType !== 'Paid') {
       if (!selectedCustomer || selectedCustomer.id === 1) {
           alert("Credit/Partial sales are not allowed for Walk-in customers. Please add a customer.");
           return;
       }
    }

    let finalAmountPaid = 0;
    if (paymentType === 'Paid') {
        finalAmountPaid = finalCartTotal;
    } else if (paymentType === 'Credit') {
        finalAmountPaid = 0;
    } else {
        finalAmountPaid = parseFloat(partialAmountInput);
        if (isNaN(finalAmountPaid) || finalAmountPaid < 0 || finalAmountPaid > finalCartTotal) {
            alert("Invalid Partial Amount");
            return;
        }
    }

    try {
        const sale = await db.createSale(
            { id: selectedCustomer?.id || 1 }, 
            cart.map(c => ({ product: c, quantity: c.cartQuantity, applied_price: c.applied_price })),
            paymentType,
            finalAmountPaid
        );
        
        if (discount > 0) {
             sale.total_amount = finalCartTotal;
             sale.discount_amount = discount;
        }
        
        setReceipt(sale);
        setCart([]);
        setDiscount(0);
        setProducts(db.getProducts()); 
        
        if (selectedCustomer) {
            const updatedCustomer = db.getCustomerById(selectedCustomer.id);
            if (updatedCustomer) setSelectedCustomer({...updatedCustomer});
        }
        
        setShowPaymentModal(false);
        setShowInvoiceModal(true); 
        setActiveMobileTab('products'); // Reset to products view on mobile
        
        // Trigger Confetti and Success Message
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 4000); // Stop animation after 4s
        
        setStatusMsg({ type: 'success', text: 'Sale Completed Successfully' });
        setTimeout(() => setStatusMsg(null), 3000); 

    } catch (error: any) {
        setStatusMsg({ type: 'error', text: error.message });
    }
  };

  const handleWhatsAppShare = () => {
      if (!receipt || !selectedCustomer) return;
      const message = generateInvoiceMessage(receipt, receipt.items);
      openWhatsApp(selectedCustomer.phone_number, message);
  };

  // --- Modal Helpers ---
  const handlePrint = () => {
      const printContent = invoiceRef.current;
      if (printContent) {
          const printWindow = window.open('', '_blank');
          if (!printWindow) {
              alert("Please allow popups to print the invoice.");
              return;
          }
          const html = `
            <!DOCTYPE html>
            <html>
            <head>
              <title>Print Invoice</title>
              <script src="https://cdn.tailwindcss.com"></script>
            </head>
            <body class="bg-white">
              ${printContent.outerHTML}
              <script>
                setTimeout(() => { window.print(); window.close(); }, 800);
              </script>
            </body>
            </html>
          `;
          printWindow.document.write(html);
          printWindow.document.close();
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

  const modalBalanceDue = paymentType === 'Paid' ? 0 
    : paymentType === 'Credit' ? finalCartTotal 
    : Math.max(0, finalCartTotal - (parseFloat(partialAmountInput) || 0));

  return (
    <div className="flex flex-col md:flex-row h-full gap-4 relative">
      <Confetti active={showConfetti} />
      
      {/* LEFT PANEL: Product Selection */}
      <div className={`flex-1 flex-col gap-4 min-h-0 ${activeMobileTab === 'cart' ? 'hidden md:flex' : 'flex'}`}>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full">
            {/* Tab Bar */}
            <div className="flex border-b border-slate-200">
                <button 
                    onClick={() => setActiveTab('search')}
                    className={`flex-1 py-3 font-bold text-sm uppercase tracking-wide flex items-center justify-center gap-2 ${activeTab === 'search' ? 'bg-white text-blue-600 border-b-2 border-blue-600' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
                >
                    <Search className="w-4 h-4"/> Search (F2)
                </button>
                <button 
                    onClick={() => setActiveTab('quick')}
                    className={`flex-1 py-3 font-bold text-sm uppercase tracking-wide flex items-center justify-center gap-2 ${activeTab === 'quick' ? 'bg-white text-orange-600 border-b-2 border-orange-600' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
                >
                    <Zap className="w-4 h-4"/> Quick Keys
                </button>
            </div>

            {/* Search Tab Content */}
            {activeTab === 'search' && (
                <div className="flex-1 flex flex-col p-4 gap-4 overflow-hidden">
                    <div className="relative">
                        <Search className="absolute left-4 top-4 text-slate-400 w-6 h-6" />
                        <input
                        ref={searchInputRef}
                        type="text"
                        placeholder="Scan Barcode or Search..."
                        className="w-full pl-12 pr-4 py-4 bg-slate-100 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-0 focus:bg-white transition-all font-bold text-lg text-slate-800"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                        />
                    </div>
                    
                    <div className="flex-1 overflow-y-auto pr-1">
                        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 pb-20 md:pb-0">
                            {filteredProducts.map(product => {
                                const isLowStock = product.stock_quantity <= product.low_stock_threshold;
                                return (
                                <button
                                    key={product.id}
                                    onClick={() => addToCart(product)}
                                    className={`flex flex-col p-3 rounded-lg border-2 text-left transition-all hover:shadow-lg relative overflow-hidden group h-32 ${
                                    isLowStock ? 'border-red-200 bg-red-50 hover:border-red-400' : 'border-slate-200 bg-white hover:border-blue-400'
                                    }`}
                                >
                                    <div className="flex justify-between items-start w-full mb-1">
                                        <span className="text-[10px] font-black px-1.5 py-0.5 bg-slate-200 text-slate-600 uppercase tracking-wide rounded-sm truncate max-w-[70%]">
                                            {getBrandName(product.brand_id)}
                                        </span>
                                        {isLowStock && <span className="text-[10px] font-bold text-white bg-red-600 px-2 py-0.5 rounded-sm uppercase">Low</span>}
                                    </div>
                                    <h3 className="font-bold text-slate-800 line-clamp-2 leading-tight text-sm group-hover:text-blue-700">{product.name}</h3>
                                    <div className="mt-auto flex justify-between items-end w-full pt-2 border-t border-slate-100">
                                        <div className="text-xs font-bold text-slate-500">Qty: {product.stock_quantity}</div>
                                        <div className="text-lg font-black text-slate-800">
                                            ₹{pricingMode === 'Wholesale' ? product.wholesale_price : product.sell_price}
                                        </div>
                                    </div>
                                </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {/* Quick Keys Tab Content */}
            {activeTab === 'quick' && (
                <div className="flex-1 overflow-y-auto p-4 bg-slate-50 pb-20 md:pb-4">
                    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                        {quickKeyProducts.map(product => (
                            <button
                                key={product.id}
                                onClick={() => addToCart(product)}
                                className="flex flex-col items-center justify-center p-4 rounded-xl bg-white border-2 border-orange-100 shadow-sm hover:border-orange-400 hover:shadow-md transition-all h-32 text-center group"
                            >
                                <div className="font-bold text-slate-800 text-sm line-clamp-2 mb-2 group-hover:text-orange-700">{product.name}</div>
                                <div className="text-xl font-black text-slate-900">
                                    ₹{pricingMode === 'Wholesale' ? product.wholesale_price : product.sell_price}
                                </div>
                                <div className="text-[10px] text-slate-400 mt-1 uppercase font-bold">{getBrandName(product.brand_id)}</div>
                            </button>
                        ))}
                        {quickKeyProducts.length === 0 && (
                            <div className="col-span-full flex flex-col items-center justify-center text-slate-400 py-10">
                                <Zap className="w-12 h-12 mb-2 opacity-20"/>
                                <p>No Quick Keys configured.</p>
                                <p className="text-xs">Mark items as 'Quick Key' in Inventory to see them here.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
            
            {/* Bottom Controls Left */}
            <div className="p-3 border-t border-slate-200 bg-white flex gap-2 hidden md:flex">
                 {heldCarts.length > 0 && (
                    <button 
                        onClick={() => setShowHeldCartsModal(true)}
                        className="bg-amber-100 text-amber-800 px-4 py-2 rounded-lg font-bold flex items-center border border-amber-200 hover:bg-amber-200 text-sm"
                    >
                        <PauseCircle className="w-4 h-4 mr-2" />
                        Recall ({heldCarts.length})
                    </button>
                )}
            </div>
        </div>
      </div>

      {/* MOBILE CART FLOATING BAR */}
      <div className={`md:hidden fixed bottom-4 left-4 right-4 z-30 transition-transform duration-300 ${activeMobileTab === 'products' && cart.length > 0 ? 'translate-y-0' : 'translate-y-32'}`}>
          <button 
            onClick={() => setActiveMobileTab('cart')} 
            className="w-full bg-slate-900 text-white p-4 rounded-xl shadow-2xl flex justify-between items-center border border-slate-700"
          >
              <div className="flex items-center gap-3">
                  <div className="bg-orange-600 text-white text-xs font-bold w-8 h-8 rounded-full flex items-center justify-center shadow-md">
                      {cart.reduce((a,c) => a + c.cartQuantity, 0)}
                  </div>
                  <div className="text-left">
                      <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Amount</div>
                      <div className="font-bold text-xl leading-none">₹{finalCartTotal.toFixed(0)}</div>
                  </div>
              </div>
              <div className="flex items-center font-bold text-sm uppercase tracking-wide text-orange-400">
                  View Cart <ChevronRight className="w-5 h-5 ml-1" />
              </div>
          </button>
      </div>

      {/* RIGHT PANEL: Cart */}
      <div className={`w-full md:w-[340px] lg:w-[450px] flex-col bg-white rounded-xl shadow-xl border border-slate-300 h-full ${activeMobileTab === 'products' ? 'hidden md:flex' : 'flex'}`}>
        
        {/* Mobile Header for Cart */}
        <div className="md:hidden p-4 border-b flex items-center gap-3 bg-slate-50 sticky top-0 z-20">
           <button onClick={() => setActiveMobileTab('products')} className="p-2 bg-white border border-slate-200 rounded-lg shadow-sm active:bg-slate-100">
                <ChevronLeft className="w-5 h-5 text-slate-600" />
           </button>
           <h3 className="font-bold text-lg text-slate-800">Current Cart</h3>
           <div className="ml-auto">
               {heldCarts.length > 0 && (
                    <button onClick={() => setShowHeldCartsModal(true)} className="relative p-2">
                        <PauseCircle className="w-6 h-6 text-amber-500" />
                        <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">{heldCarts.length}</span>
                    </button>
               )}
           </div>
        </div>

        {/* Customer Header */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 md:rounded-t-xl space-y-3">
          {/* Active Customer Card */}
          <div className={`flex items-center justify-between bg-white border rounded-lg p-3 shadow-sm ${pricingMode === 'Wholesale' ? 'border-purple-300 ring-1 ring-purple-100' : 'border-slate-200'}`}>
            <div className="flex items-center gap-3">
               <div className={`p-2 rounded-full border ${pricingMode === 'Wholesale' ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-slate-200 text-slate-600 border-slate-300'}`}>
                   {pricingMode === 'Wholesale' ? <Briefcase className="w-5 h-5"/> : <User className="w-5 h-5" />}
               </div>
               <div className="overflow-hidden">
                   <div className="font-bold text-slate-800 text-sm truncate max-w-[120px]">{selectedCustomer?.name}</div>
                   <div className="text-xs text-slate-500 font-medium flex items-center gap-2">
                       {selectedCustomer?.phone_number}
                       {pricingMode === 'Wholesale' && <span className="bg-purple-600 text-white px-1.5 py-0.5 rounded-[3px] text-[9px] font-bold uppercase tracking-wider">Trade</span>}
                   </div>
               </div>
            </div>
            <div className="text-right shrink-0">
                <div className="text-[10px] uppercase text-slate-400 font-black mb-1">Credit Due</div>
                <div className="flex items-center justify-end gap-2">
                    <span className={`font-black text-lg ${selectedCustomer?.current_credit_balance && selectedCustomer.current_credit_balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        ₹{selectedCustomer?.current_credit_balance.toFixed(0)}
                    </span>
                    {selectedCustomer?.id !== 1 && (
                        <button 
                            onClick={() => onViewCustomer && selectedCustomer && onViewCustomer(selectedCustomer.id)}
                            className="p-1 hover:bg-slate-100 rounded text-blue-600 hidden md:block" title="View History"
                        >
                            <ExternalLink className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>
          </div>
          
          {/* Customer Search Bar */}
          <div className="relative">
             <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
             <div className="flex gap-2">
                 <input 
                    type="text" 
                    value={customerSearch}
                    onChange={handleCustomerSearch}
                    className="flex-1 pl-9 pr-3 py-2 text-sm border-2 border-slate-200 rounded-lg focus:border-slate-400 outline-none font-medium"
                    placeholder="Search Phone or Name..."
                 />
                 <button onClick={() => setShowAddCustomerModal(true)} className="bg-slate-800 text-white p-2 rounded-lg hover:bg-slate-700"><Plus className="w-5 h-5" /></button>
             </div>
             {searchResults.length > 0 && (
                 <div className="absolute top-full left-0 right-12 mt-1 bg-white border border-slate-200 rounded-lg shadow-xl z-20 max-h-48 overflow-y-auto">
                     {searchResults.map(c => (
                         <button key={c.id} onClick={() => selectCustomer(c)} className="w-full text-left px-3 py-3 hover:bg-orange-50 border-b border-slate-100 text-sm font-medium text-slate-700 flex justify-between">
                             <span>{c.name}</span> 
                             <span className="text-slate-400 text-xs">{c.customer_type === 'Wholesale' ? 'Trade' : 'Retail'}</span>
                         </button>
                     ))}
                 </div>
             )}
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-2 bg-slate-50">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
              <Box className="w-16 h-16 mb-2 text-slate-300" />
              <p className="font-bold uppercase tracking-wide">Cart Empty</p>
              <div className="flex gap-2 mt-4 text-xs font-bold text-slate-500 hidden md:flex">
                  <span className="bg-white border border-slate-200 p-1.5 rounded">F2 SEARCH</span>
                  <span className="bg-white border border-slate-200 p-1.5 rounded">F4 HOLD</span>
                  <span className="bg-white border border-slate-200 p-1.5 rounded">F9 PAY</span>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {cart.map(item => (
                <div key={item.id} className="grid grid-cols-12 gap-2 items-center p-3 rounded-lg bg-white shadow-sm border border-slate-200 text-sm group">
                  <div className="col-span-5 leading-tight">
                      <div className="font-bold text-slate-800">{item.name}</div>
                      {pricingMode === 'Wholesale' && <div className="text-[10px] text-purple-600 font-bold">Trade Price</div>}
                  </div>
                  <div className="col-span-3 flex items-center justify-center">
                      <button onClick={() => updateQuantity(item.id, -1)} className="w-7 h-7 bg-slate-100 border border-slate-300 rounded-l hover:bg-slate-200 font-bold">-</button>
                      <input type="number" value={item.cartQuantity} onChange={(e) => updateManualQuantity(item.id, e.target.value)} className="w-10 h-7 text-center border-y border-slate-300 text-xs font-bold bg-white" />
                      <button onClick={() => updateQuantity(item.id, 1)} className="w-7 h-7 bg-slate-100 border border-slate-300 rounded-r hover:bg-slate-200 font-bold">+</button>
                  </div>
                  <div className="col-span-2 text-right">
                      <input 
                        type="number" 
                        className="w-full text-right font-medium text-slate-600 border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none bg-transparent"
                        value={item.applied_price}
                        onChange={(e) => updateItemPrice(item.id, e.target.value)}
                      />
                  </div>
                  <div className="col-span-2 flex items-center justify-end gap-2">
                      <span className="font-black text-slate-900">{(item.applied_price * item.cartQuantity).toFixed(0)}</span>
                      <button onClick={() => removeFromCart(item.id)} className="text-slate-400 hover:text-red-500 md:opacity-0 md:group-hover:opacity-100 transition-opacity"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-300 md:rounded-b-xl shadow-inner">
            {statusMsg && (
                <div className={`mb-3 p-2 text-center text-sm rounded font-bold border ${statusMsg.type === 'success' ? 'bg-green-100 text-green-800 border-green-200' : 'bg-red-100 text-red-800 border-red-200'}`}>
                    {statusMsg.text}
                </div>
            )}
            
            {/* Admin Profit Margin Indicator */}
            {canSeeMargin && cart.length > 0 && (
                <div className={`mb-2 px-3 py-1.5 rounded flex justify-between items-center text-xs font-bold border ${marginPercent < 15 ? 'bg-red-50 text-red-700 border-red-100' : 'bg-green-50 text-green-700 border-green-100'}`}>
                    <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3"/> Est. Profit</span>
                    <span>₹{estimatedProfit.toFixed(0)} ({marginPercent.toFixed(1)}%)</span>
                </div>
            )}
            
            {/* Totals & Discounts */}
            <div className="space-y-2 mb-4 text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="flex justify-between items-center">
                    <span className="font-medium">Subtotal</span>
                    <span className="font-bold">₹{cartSubTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="font-medium">Discount (₹)</span>
                    <input 
                        type="number" 
                        value={discount === 0 ? '' : discount} 
                        onChange={e => setDiscount(parseFloat(e.target.value) || 0)}
                        placeholder="0"
                        className="w-20 text-right p-1 border border-slate-300 rounded text-xs font-bold focus:border-orange-500 outline-none"
                    />
                </div>
                <div className="flex justify-between text-2xl font-black text-slate-900 pt-2 border-t border-slate-200 mt-2">
                    <span>TOTAL</span><span>₹{finalCartTotal.toFixed(0)}</span>
                </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
                <button onClick={handleHoldCart} disabled={cart.length === 0} className="col-span-1 flex flex-col items-center justify-center py-3 bg-slate-100 text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-200 font-bold uppercase disabled:opacity-50">
                    <PauseCircle className="w-5 h-5 mb-1" />
                    <span className="text-[10px]">Hold F4</span>
                </button>
                <button onClick={handleSaveAndPrintQuote} disabled={cart.length === 0} className="col-span-1 flex flex-col items-center justify-center py-3 bg-white border border-slate-300 text-purple-700 rounded-lg hover:bg-purple-50 font-bold uppercase disabled:opacity-50">
                    <Save className="w-5 h-5 mb-1" />
                    <span className="text-[10px]">Quote</span>
                </button>
                <button onClick={handleInitiatePayment} disabled={cart.length === 0} className="col-span-2 flex items-center justify-center py-3 bg-orange-600 text-white rounded-lg font-black text-xl shadow-md hover:bg-orange-700 disabled:opacity-50 disabled:bg-slate-400">
                    PAY <span className="text-sm font-normal ml-2 opacity-80">(F9)</span>
                </button>
            </div>
        </div>

        {/* --- PAYMENT MODAL --- */}
        {showPaymentModal && (
          <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200">
               <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
                  <h3 className="font-bold flex items-center gap-2 uppercase tracking-wide"><Wallet className="w-5 h-5 text-orange-500"/> Payment</h3>
                  <button onClick={() => setShowPaymentModal(false)}><X className="w-6 h-6 hover:text-orange-500 transition"/></button>
               </div>
               
               <div className="p-6 space-y-6">
                  {/* Amount Display */}
                  <div className="text-center bg-slate-50 py-4 rounded-xl border border-slate-100">
                    <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Total Payable</div>
                    <div className="text-5xl font-black text-slate-800">₹{finalCartTotal.toFixed(0)}</div>
                  </div>

                  {/* Payment Type Selection */}
                  <div className="grid grid-cols-3 gap-2">
                     <button 
                        onClick={() => setPaymentType('Paid')}
                        className={`py-3 text-sm font-bold rounded border-2 uppercase tracking-tight ${paymentType === 'Paid' ? 'bg-green-600 text-white border-green-600 shadow-md' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                     >
                       Full Cash
                     </button>
                     <button 
                         onClick={() => setPaymentType('Partial')}
                         className={`py-3 text-sm font-bold rounded border-2 uppercase tracking-tight ${paymentType === 'Partial' ? 'bg-yellow-500 text-white border-yellow-500 shadow-md' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                     >
                       Partial
                     </button>
                     <button 
                         onClick={() => setPaymentType('Credit')}
                         className={`py-3 text-sm font-bold rounded border-2 uppercase tracking-tight ${paymentType === 'Credit' ? 'bg-red-500 text-white border-red-500 shadow-md' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                     >
                       Credit
                     </button>
                  </div>

                  {/* Dynamic Inputs */}
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-3">
                     {paymentType === 'Partial' && (
                       <div>
                          <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Amount Received</label>
                          <div className="relative">
                            <span className="absolute left-3 top-2.5 text-slate-400 font-bold">₹</span>
                            <input 
                              type="number" 
                              autoFocus
                              className="w-full pl-8 pr-4 py-2 border-2 border-slate-300 rounded font-bold text-slate-800 focus:border-orange-500 outline-none"
                              value={partialAmountInput}
                              onChange={e => setPartialAmountInput(e.target.value)}
                            />
                          </div>
                       </div>
                     )}
                     
                     <div className="flex justify-between items-center pt-1">
                        <span className="text-sm font-bold text-slate-600 uppercase">Balance Due:</span>
                        <span className={`text-xl font-black ${modalBalanceDue > 0 ? 'text-red-600' : 'text-green-600'}`}>
                          ₹{modalBalanceDue.toFixed(0)}
                        </span>
                     </div>
                  </div>
                  
                  {/* Warning for Credit Sales */}
                  {(paymentType === 'Credit' || paymentType === 'Partial') && selectedCustomer?.id === 1 && (
                      <div className="flex gap-2 p-3 bg-red-50 text-red-700 text-xs rounded border border-red-200 font-bold items-start">
                         <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                         <span>Walk-in customers cannot take credit. Add customer first.</span>
                      </div>
                  )}

                  <button 
                    onClick={handleConfirmSale}
                    disabled={(paymentType !== 'Paid' && selectedCustomer?.id === 1)}
                    className="w-full py-4 bg-slate-900 text-white rounded-lg font-black text-lg shadow-xl hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wide flex items-center justify-center gap-2"
                  >
                    <Printer className="w-5 h-5"/> Complete Sale
                  </button>
               </div>
            </div>
          </div>
        )}

        {/* --- HELD CARTS MODAL --- */}
        {showHeldCartsModal && (
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg border border-slate-200">
                    <div className="p-4 border-b bg-slate-50 rounded-t-xl flex justify-between items-center">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2"><PauseCircle className="w-5 h-5 text-amber-500"/> Held Carts</h3>
                        <button onClick={() => setShowHeldCartsModal(false)}><X className="w-6 h-6 text-slate-400 hover:text-red-500"/></button>
                    </div>
                    <div className="p-4 max-h-[60vh] overflow-y-auto space-y-3">
                        {heldCarts.length === 0 && <p className="text-center text-slate-400 py-4 font-medium">No carts currently on hold.</p>}
                        {heldCarts.map(h => (
                            <div key={h.id} className="border border-slate-200 rounded-lg p-4 hover:bg-slate-50 flex justify-between items-center shadow-sm">
                                <div>
                                    <div className="font-bold text-slate-800 text-lg">{h.note}</div>
                                    <div className="text-xs text-slate-500 font-medium">{new Date(h.timestamp).toLocaleTimeString()} • {h.items.length} items</div>
                                    <div className="text-sm font-bold text-orange-600 mt-1">Total: ₹{h.items.reduce((s,i) => s + i.sell_price * i.cartQuantity, 0).toFixed(0)}</div>
                                </div>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={() => handleRecallCart(h)}
                                        className="bg-blue-600 text-white px-3 py-2 rounded font-bold shadow hover:bg-blue-700" title="Recall"
                                    >
                                        Recall
                                    </button>
                                    <button 
                                        onClick={() => deleteHeldCart(h.id)}
                                        className="bg-slate-200 text-slate-600 p-2 rounded hover:bg-red-100 hover:text-red-600" title="Discard"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )}

        {/* --- INVOICE MODAL --- */}
        {showInvoiceModal && receipt && (
            <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col border border-slate-300">
                    <div className="flex justify-between items-center p-4 border-b bg-slate-50">
                        <h3 className="text-lg font-black text-slate-800 uppercase tracking-wide">Invoice Generated</h3>
                        <button onClick={handleCloseInvoiceModal}><X className="w-6 h-6 text-slate-500 hover:text-slate-800" /></button>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto bg-slate-200 p-6">
                        <div className="shadow-xl transform scale-100 origin-top">
                           <InvoiceTemplate ref={invoiceRef} sale={receipt} items={receipt.items || []} />
                        </div>
                    </div>

                    <div className="p-4 border-t flex justify-between gap-3 bg-white rounded-b-lg">
                        <div className="flex gap-3">
                             <button 
                                onClick={handleWhatsAppShare} 
                                className="px-4 py-3 bg-green-600 text-white font-bold rounded-lg flex items-center shadow hover:bg-green-700 uppercase text-sm"
                                title="Share on WhatsApp"
                             >
                                <MessageCircle className="w-5 h-5 mr-2" /> 
                                WhatsApp
                            </button>
                        </div>
                        <div className="flex gap-3">
                            <button 
                                onClick={handleCloseInvoiceModal} 
                                className="px-4 py-3 bg-slate-200 text-slate-700 font-bold rounded-lg flex items-center shadow hover:bg-slate-300 uppercase text-sm"
                            >
                                <RefreshCw className="w-4 h-4 mr-2" /> 
                                New Sale
                            </button>
                            <button 
                                onClick={handlePrint} 
                                className="px-6 py-3 bg-slate-900 text-white font-bold rounded-lg flex items-center shadow hover:bg-slate-800 uppercase text-sm"
                            >
                                <Printer className="w-4 h-4 mr-2" /> 
                                Print Invoice
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* Add Customer Modal */}
        {showAddCustomerModal && (
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm border border-slate-200">
                    <div className="flex justify-between items-center p-4 border-b bg-slate-50 rounded-t-xl">
                        <h3 className="text-lg font-bold text-slate-800">New Customer</h3>
                        <button onClick={() => setShowAddCustomerModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
                    </div>
                    <div className="p-5 space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
                            <input type="text" value={newCustomer.name} onChange={e => setNewCustomer({...newCustomer, name: e.target.value})} className="w-full border-2 border-slate-200 rounded-lg p-2.5 text-sm focus:border-orange-500 outline-none font-medium" />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phone Number</label>
                            <input type="text" value={newCustomer.phone} onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})} className="w-full border-2 border-slate-200 rounded-lg p-2.5 text-sm focus:border-orange-500 outline-none font-medium" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Type</label>
                                <select 
                                    className="w-full border-2 border-slate-200 rounded-lg p-2.5 text-sm focus:border-orange-500 outline-none font-medium"
                                    value={newCustomer.type}
                                    onChange={e => setNewCustomer({...newCustomer, type: e.target.value})}
                                >
                                    <option value="Retail">Retail</option>
                                    <option value="Wholesale">Trade/Wholesale</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Address</label>
                                <input type="text" value={newCustomer.address} onChange={e => setNewCustomer({...newCustomer, address: e.target.value})} className="w-full border-2 border-slate-200 rounded-lg p-2.5 text-sm focus:border-orange-500 outline-none font-medium" />
                            </div>
                        </div>
                        <button onClick={handleAddCustomer} className="w-full bg-slate-900 text-white py-3 rounded-lg font-bold mt-2 uppercase tracking-wide hover:bg-slate-800">Save Customer</button>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};
