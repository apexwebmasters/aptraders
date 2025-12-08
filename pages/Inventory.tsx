
import React, { useState, useEffect, useRef } from 'react';
import { db } from '../services/mockDb';
import { Product, InventoryLog, Category, Brand, User, UserRole } from '../types';
import { Plus, Search, Wand2, X, PackagePlus, Barcode, RefreshCcw, History, List, Package, ArrowUp, ArrowDown, AlertTriangle, Printer, Upload, Download, Globe, Loader2, Edit, Trash2, Zap } from 'lucide-react';
import { generateLocalSlangTags } from '../services/geminiService';

interface InventoryProps {
    currentUser?: User;
}

export const Inventory: React.FC<InventoryProps> = ({ currentUser }) => {
  // Navigation & Data State
  const [activeTab, setActiveTab] = useState<'list' | 'history'>('list');
  const [products, setProducts] = useState<Product[]>([]);
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);

  // Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all');
  const [selectedBrand, setSelectedBrand] = useState<number | 'all'>('all');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Loading & Status
  const [loadingAi, setLoadingAi] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // File Upload Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Permissions
  const canSeeCost = currentUser?.role !== UserRole.STAFF;
  const canEdit = currentUser?.role !== UserRole.STAFF;

  // --- Add Product Form State ---
  const initialProductState: Partial<Product> = {
    name: '', sku: '', barcode: '', hsn_code: '', gst_rate: 18,
    buy_price: 0, sell_price: 0, wholesale_price: 0, stock_quantity: 0, unit_type: 'pcs', 
    search_tags: '', category_id: 1, brand_id: 1, low_stock_threshold: 5, is_quick_key: false
  };
  const [newProduct, setNewProduct] = useState<Partial<Product>>(initialProductState);

  // --- Restock Form State ---
  const [restockData, setRestockData] = useState<{
    product: Product | null,
    addQuantity: number,
    newBuyPrice: number
  }>({ product: null, addQuantity: 0, newBuyPrice: 0 });

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setProducts(db.getProducts());
    setLogs(db.getInventoryLogs());
    setCategories(db.getCategories());
    setBrands(db.getBrands());
  };

  // ==========================================
  // FILTERS
  // ==========================================
  const filteredProducts = products.filter(p => {
    const matchesSearch = searchTerm === '' || 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        p.barcode.includes(searchTerm) ||
        p.search_tags.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.category_id === selectedCategory;
    const matchesBrand = selectedBrand === 'all' || p.brand_id === selectedBrand;
    const matchesLowStock = !showLowStockOnly || p.stock_quantity <= p.low_stock_threshold;
    return matchesSearch && matchesCategory && matchesBrand && matchesLowStock;
  });

  const getCategoryName = (id: number) => categories.find(c => c.id === id)?.name || '-';
  const getBrandName = (id: number) => brands.find(b => b.id === id)?.name || '-';

  // ==========================================
  // ACTIONS
  // ==========================================
  const handleGenerateTags = async () => {
    if (!newProduct.name) return;
    setLoadingAi(true);
    const categoryName = getCategoryName(Number(newProduct.category_id));
    
    // Call Gemini API
    const tags = await generateLocalSlangTags(newProduct.name, categoryName);
    if (tags) {
        setNewProduct(prev => ({...prev, search_tags: tags }));
    }
    setLoadingAi(false);
  };

  const generateBarcode = () => {
    const code = `AP-${Date.now().toString().slice(-8)}`;
    setNewProduct(prev => ({ ...prev, barcode: code }));
  };

  const handleOpenAddModal = () => {
      setNewProduct(initialProductState);
      setIsEditing(false);
      setIsAddModalOpen(true);
  }

  const handleOpenEditModal = (product: Product) => {
      setNewProduct(product);
      setIsEditing(true);
      setIsAddModalOpen(true);
  }

  const handleDeleteProduct = (id: number, name: string) => {
      if (confirm(`Are you sure you want to delete "${name}"? This cannot be undone.`)) {
          db.deleteProduct(id);
          refreshData();
          setStatusMsg(`Deleted ${name}`);
          setTimeout(() => setStatusMsg(null), 3000);
      }
  }

  const handleSaveProduct = () => {
    if (!newProduct.name || !newProduct.sell_price) {
        alert("Product Name and Sell Price are required.");
        return;
    }
    const finalProduct = { ...newProduct };
    
    // Auto-set Wholesale Price if missing (default to 10% less than sell price)
    if (!finalProduct.wholesale_price) {
        finalProduct.wholesale_price = Math.round(finalProduct.sell_price * 0.9);
    }

    if (isEditing && newProduct.id) {
        // Update Logic
        db.updateProduct(finalProduct as Product);
        setStatusMsg("Product Updated Successfully!");
    } else {
        // Create Logic
        if (!finalProduct.barcode) {
            finalProduct.barcode = `GEN-${Math.floor(100000 + Math.random() * 900000)}`;
        }
        db.addProduct({ ...finalProduct } as Omit<Product, 'id'>);
        setStatusMsg("Product Added Successfully!");
    }
    
    refreshData();
    setIsAddModalOpen(false);
    setNewProduct(initialProductState);
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const openRestockModal = (product: Product) => {
      setRestockData({
          product,
          addQuantity: 0,
          newBuyPrice: product.buy_price
      });
      setIsRestockModalOpen(true);
  };

  const handleRestockSubmit = () => {
      if (!restockData.product || restockData.addQuantity <= 0) {
          alert("Please enter a valid quantity.");
          return;
      }
      db.restockProduct(
          restockData.product.id, 
          restockData.addQuantity, 
          restockData.newBuyPrice
      );
      refreshData();
      setIsRestockModalOpen(false);
      setStatusMsg(`Restocked ${restockData.product.name} successfully!`);
      setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      // Future implementation: CSV Import
      refreshData();
  };

  const triggerFileUpload = () => {
      fileInputRef.current?.click();
  };

  // CSV Export Logic
  const handleExportCSV = () => {
    // Header row
    const headers = ['Name', 'BuyPrice', 'SellPrice', 'WholesalePrice', 'Stock', 'Barcode'];
    const csvContent = [
      headers.join(','),
      ...products.map(p => {
         const safeName = p.name.replace(/"/g, '""'); 
         // Hide Buy Price for staff in CSV
         const bp = canSeeCost ? p.buy_price : 0; 
         return `"${safeName}",${bp},${p.sell_price},${p.wholesale_price},${p.stock_quantity},"${p.barcode}"`;
      })
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'ap_inventory.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Stats
  const totalValue = products.reduce((acc, p) => acc + (p.buy_price * p.stock_quantity), 0);
  const lowStockCount = products.filter(p => p.stock_quantity <= p.low_stock_threshold).length;

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Inventory</h2>
            <div className="flex gap-4 mt-2">
                <button 
                    onClick={() => setActiveTab('list')}
                    className={`pb-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'list' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    <List className="w-4 h-4" /> Stock List
                </button>
                <button 
                    onClick={() => setActiveTab('history')}
                    className={`pb-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'history' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    <History className="w-4 h-4" /> Stock Logs
                </button>
            </div>
          </div>

          {activeTab === 'list' && (
              <div className="flex gap-2">
                 <input 
                    type="file" 
                    accept=".csv" 
                    className="hidden" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                 />
                 {canEdit && (
                    <>
                        <button onClick={handleExportCSV} className="bg-white border p-2 rounded hover:bg-slate-50 text-slate-600"><Download className="w-4 h-4"/></button>
                        <button onClick={triggerFileUpload} className="bg-white border p-2 rounded hover:bg-slate-50 text-slate-600"><Upload className="w-4 h-4"/></button>
                    </>
                 )}
                 {canEdit && (
                     <button 
                        onClick={handleOpenAddModal}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center shadow hover:bg-blue-700 transition text-sm font-bold"
                     >
                        <Plus className="w-5 h-5 mr-2" /> Add Product
                     </button>
                 )}
              </div>
          )}
      </div>

      {statusMsg && (
        <div className="bg-green-100 text-green-700 p-3 rounded-lg border border-green-200 text-center font-medium animate-pulse">
            {statusMsg}
        </div>
      )}

      {/* --- STATS BAR --- */}
      {activeTab === 'list' && (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
              <div>
                  <p className="text-xs text-slate-500 uppercase font-bold">Total SKUs</p>
                  <p className="text-2xl font-bold text-slate-800">{products.length}</p>
              </div>
              <div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><Package className="w-6 h-6"/></div>
          </div>
          {canSeeCost ? (
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
                <div>
                    <p className="text-xs text-slate-500 uppercase font-bold">Stock Value (Cost)</p>
                    <p className="text-2xl font-bold text-slate-800">₹{totalValue.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-green-50 text-green-600 rounded-lg font-bold">₹</div>
            </div>
          ) : (
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center opacity-50">
                <div>
                    <p className="text-xs text-slate-500 uppercase font-bold">Stock Value</p>
                    <p className="text-lg text-slate-400 italic">Hidden for Staff</p>
                </div>
                <div className="p-3 bg-slate-50 text-slate-400 rounded-lg font-bold">₹</div>
            </div>
          )}
          <button 
             onClick={() => setShowLowStockOnly(!showLowStockOnly)}
             className={`p-4 rounded-xl border shadow-sm flex justify-between items-center transition-colors ${showLowStockOnly ? 'bg-red-50 border-red-300 ring-1 ring-red-300' : 'bg-white border-slate-200 hover:bg-slate-50'}`}
          >
              <div className="text-left">
                  <p className={`text-xs uppercase font-bold ${lowStockCount > 0 ? 'text-red-600' : 'text-slate-500'}`}>Low Stock Alerts</p>
                  <p className={`text-2xl font-bold ${lowStockCount > 0 ? 'text-red-700' : 'text-slate-800'}`}>{lowStockCount}</p>
              </div>
              <div className={`p-3 rounded-lg ${lowStockCount > 0 ? 'bg-white text-red-600' : 'bg-slate-50 text-slate-600'}`}><AlertTriangle className="w-6 h-6"/></div>
          </button>
      </div>
      )}

      {/* --- FILTERS --- */}
      {activeTab === 'list' && (
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
              <input 
                  type="text" 
                  placeholder="Search by Name, Barcode, or Tags..." 
                  className="w-full pl-9 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
              />
          </div>
          <select 
              className="p-2 border rounded-lg text-sm min-w-[150px] outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-auto"
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value === 'all' ? 'all' : Number(e.target.value))}
          >
              <option value="all">All Categories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button onClick={refreshData} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg" title="Refresh">
              <RefreshCcw className="w-5 h-5" />
          </button>
      </div>
      )}

      {/* --- PRODUCT LIST TAB --- */}
      {activeTab === 'list' && (
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse min-w-[800px]">
                    <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
                        <tr>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase">Product Info</th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Retail Price</th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Trade Price</th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">Stock</th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredProducts.map(p => {
                            const isLow = p.stock_quantity <= p.low_stock_threshold;
                            return (
                                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="p-4">
                                        <div className="font-bold text-slate-800">{p.name}</div>
                                        <div className="flex gap-2 items-center mt-1">
                                            <span className="text-xs text-slate-500 font-mono flex items-center gap-1">
                                                <Barcode className="w-3 h-3"/> {p.barcode}
                                            </span>
                                            {p.is_quick_key && <span className="text-[10px] bg-yellow-100 text-yellow-700 px-1 rounded flex items-center"><Zap className="w-3 h-3 mr-0.5"/>Quick Key</span>}
                                        </div>
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="font-bold text-slate-800">₹{p.sell_price}</div>
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="font-bold text-blue-600">₹{p.wholesale_price}</div>
                                        {canSeeCost && <div className="text-xs text-slate-400">Buy: ₹{p.buy_price}</div>}
                                    </td>
                                    <td className="p-4 text-center">
                                        <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${isLow ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                                            {p.stock_quantity} {p.unit_type}
                                        </div>
                                        {isLow && <div className="text-[10px] text-red-500 font-bold mt-1">Low Stock</div>}
                                    </td>
                                    <td className="p-4 text-center">
                                        <div className="flex gap-2 justify-center">
                                            <button 
                                                onClick={() => openRestockModal(p)}
                                                className="text-blue-600 hover:bg-blue-50 px-3 py-1 rounded border border-blue-200 text-xs font-bold flex items-center"
                                                title="Restock"
                                            >
                                                <PackagePlus className="w-3 h-3 mr-1"/>
                                            </button>
                                            {canEdit && (
                                                <>
                                                    <button 
                                                        onClick={() => handleOpenEditModal(p)}
                                                        className="text-orange-600 hover:bg-orange-50 px-3 py-1 rounded border border-orange-200 text-xs font-bold flex items-center"
                                                    >
                                                        <Edit className="w-3 h-3" />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDeleteProduct(p.id, p.name)}
                                                        className="text-red-600 hover:bg-red-50 px-3 py-1 rounded border border-red-200 text-xs font-bold flex items-center"
                                                    >
                                                        <Trash2 className="w-3 h-3" />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
      )}

      {/* --- HISTORY TAB --- */}
      {activeTab === 'history' && (
          <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse min-w-[600px]">
                    <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
                        <tr>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase">Time</th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase">Product</th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">Change</th>
                            <th className="p-4 text-xs font-bold text-slate-500 uppercase">Reason</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {logs.slice(0, 100).map(log => {
                            const product = products.find(p => p.id === log.product_id);
                            return (
                                <tr key={log.id} className="hover:bg-slate-50">
                                    <td className="p-4 text-sm text-slate-500 whitespace-nowrap">
                                        {new Date(log.timestamp).toLocaleString()}
                                    </td>
                                    <td className="p-4 font-medium text-slate-800">
                                        {product?.name || `Product #${log.product_id}`}
                                    </td>
                                    <td className="p-4 text-center">
                                        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-bold ${log.change_amount > 0 ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50'}`}>
                                            {log.change_amount > 0 ? <ArrowUp className="w-3 h-3 mr-1"/> : <ArrowDown className="w-3 h-3 mr-1"/>}
                                            {Math.abs(log.change_amount)}
                                        </span>
                                    </td>
                                    <td className="p-4 text-sm text-slate-600">
                                        {log.reason}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
              </div>
          </div>
      )}

      {/* --- ADD/EDIT PRODUCT MODAL --- */}
      {isAddModalOpen && canEdit && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="p-5 border-b sticky top-0 bg-white z-10 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-slate-800">{isEditing ? 'Edit Product' : 'Add New Product'}</h3>
                    <button onClick={() => setIsAddModalOpen(false)}><X className="w-6 h-6 text-slate-400 hover:text-red-500" /></button>
                </div>
                
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Basic Info */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-slate-700 border-b pb-1">Basic Info</h4>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1">Product Name *</label>
                            <input type="text" className="w-full border rounded p-2 text-sm" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} placeholder="e.g. Asian Paints Royale" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">Category</label>
                                <select className="w-full border rounded p-2 text-sm" value={newProduct.category_id} onChange={e => setNewProduct({...newProduct, category_id: Number(e.target.value)})}>
                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">Brand</label>
                                <select className="w-full border rounded p-2 text-sm" value={newProduct.brand_id} onChange={e => setNewProduct({...newProduct, brand_id: Number(e.target.value)})}>
                                    {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1">Barcode</label>
                            <div className="flex gap-2">
                                <input type="text" className="w-full border rounded p-2 text-sm font-mono" value={newProduct.barcode} onChange={e => setNewProduct({...newProduct, barcode: e.target.value})} placeholder="Scan or Type" />
                                <button onClick={generateBarcode} className="px-3 bg-slate-100 border hover:bg-slate-200 rounded" title="Generate Random"><Barcode className="w-4 h-4"/></button>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 mt-2 bg-yellow-50 p-2 rounded border border-yellow-200">
                            <input 
                                type="checkbox" 
                                id="is_quick_key"
                                checked={newProduct.is_quick_key} 
                                onChange={e => setNewProduct({...newProduct, is_quick_key: e.target.checked})}
                                className="w-4 h-4 text-orange-600 rounded"
                            />
                            <label htmlFor="is_quick_key" className="text-sm font-bold text-yellow-800">Add to POS Quick Keys</label>
                        </div>
                    </div>

                    {/* Stock & Pricing */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-slate-700 border-b pb-1">Pricing & Stock</h4>
                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">Buy Price (₹)</label>
                                <input type="number" className="w-full border rounded p-2 text-sm" value={newProduct.buy_price} onChange={e => setNewProduct({...newProduct, buy_price: parseFloat(e.target.value)})} />
                             </div>
                             <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">Retail Sell Price (₹) *</label>
                                <input type="number" className="w-full border rounded p-2 text-sm font-bold" value={newProduct.sell_price} onChange={e => setNewProduct({...newProduct, sell_price: parseFloat(e.target.value)})} />
                             </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1">Wholesale / Trade Price (₹)</label>
                            <input 
                                type="number" 
                                className="w-full border rounded p-2 text-sm text-blue-700 font-bold bg-blue-50" 
                                value={newProduct.wholesale_price} 
                                onChange={e => setNewProduct({...newProduct, wholesale_price: parseFloat(e.target.value)})} 
                                placeholder="Lower price for contractors"
                            />
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                             <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">{isEditing ? 'Current Qty' : 'Initial Qty'}</label>
                                <input type="number" className="w-full border rounded p-2 text-sm" value={newProduct.stock_quantity} onChange={e => setNewProduct({...newProduct, stock_quantity: parseFloat(e.target.value)})} />
                             </div>
                             <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">Unit</label>
                                <select className="w-full border rounded p-2 text-sm" value={newProduct.unit_type} onChange={e => setNewProduct({...newProduct, unit_type: e.target.value as any})}>
                                    <option value="pcs">Pcs</option>
                                    <option value="kg">Kg</option>
                                    <option value="ltr">Ltr</option>
                                    <option value="box">Box</option>
                                    <option value="meter">Meter</option>
                                    <option value="bag">Bag</option>
                                    <option value="bucket">Bucket</option>
                                    <option value="pkt">Packet</option>
                                </select>
                             </div>
                             <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">Low Alert</label>
                                <input type="number" className="w-full border rounded p-2 text-sm" value={newProduct.low_stock_threshold} onChange={e => setNewProduct({...newProduct, low_stock_threshold: parseFloat(e.target.value)})} />
                             </div>
                        </div>
                    </div>

                    {/* AI Tagging */}
                    <div className="md:col-span-2 space-y-2">
                         <h4 className="font-bold text-slate-700 border-b pb-1 flex justify-between items-center">
                             Search Tags (Slang/Local)
                             <button onClick={handleGenerateTags} disabled={loadingAi} className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded flex items-center hover:bg-purple-200">
                                 {loadingAi ? 'Generating...' : <><Wand2 className="w-3 h-3 mr-1"/> AI Generate</>}
                             </button>
                         </h4>
                         <textarea 
                             className="w-full border rounded p-2 text-sm h-16" 
                             placeholder="e.g. Paint, Rang, Wall Color..."
                             value={newProduct.search_tags}
                             onChange={e => setNewProduct({...newProduct, search_tags: e.target.value})}
                         />
                         <p className="text-xs text-slate-400">Used for searching products using local names.</p>
                    </div>
                </div>

                <div className="p-5 border-t bg-slate-50 flex justify-end gap-3 sticky bottom-0">
                    <button onClick={() => setIsAddModalOpen(false)} className="px-5 py-2 text-slate-600 font-bold hover:bg-slate-200 rounded">Cancel</button>
                    <button onClick={handleSaveProduct} className="px-6 py-2 bg-blue-600 text-white font-bold rounded shadow hover:bg-blue-700">{isEditing ? 'Update Product' : 'Save Product'}</button>
                </div>
            </div>
        </div>
      )}

      {/* --- RESTOCK MODAL --- */}
      {isRestockModalOpen && restockData.product && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
             <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm">
                 <div className="p-4 border-b bg-slate-50 rounded-t-xl">
                     <h3 className="font-bold text-slate-800">Restock Product</h3>
                     <p className="text-sm text-slate-500">{restockData.product.name}</p>
                 </div>
                 <div className="p-6 space-y-4">
                     <div>
                         <label className="block text-xs font-bold text-slate-500 mb-1">Add Quantity ({restockData.product.unit_type})</label>
                         <input type="number" autoFocus className="w-full border rounded p-2 font-bold text-lg" value={restockData.addQuantity} onChange={e => setRestockData({...restockData, addQuantity: parseFloat(e.target.value)})} />
                     </div>
                     {canSeeCost && (
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1">New Buy Price (Optional)</label>
                            <input type="number" className="w-full border rounded p-2" value={restockData.newBuyPrice} onChange={e => setRestockData({...restockData, newBuyPrice: parseFloat(e.target.value)})} />
                            <p className="text-[10px] text-slate-400 mt-1">Leave as is to keep current buy price.</p>
                        </div>
                     )}
                 </div>
                 <div className="p-4 border-t flex justify-end gap-3">
                     <button onClick={() => setIsRestockModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded">Cancel</button>
                     <button onClick={handleRestockSubmit} className="px-6 py-2 bg-blue-600 text-white font-bold rounded hover:bg-blue-700">Confirm</button>
                 </div>
             </div>
        </div>
      )}
    </div>
  );
};
