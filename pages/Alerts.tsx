
import React, { useState, useEffect } from 'react';
import { db } from '../services/mockDb';
import { Product } from '../types';
import { AlertTriangle, PackagePlus, RefreshCw } from 'lucide-react';

export const Alerts: React.FC = () => {
  const [lowStockItems, setLowStockItems] = useState<Product[]>([]);
  const [refreshKey, setRefreshKey] = useState(0); // Hack to force refresh after restock

  useEffect(() => {
    // In a real app, fetch from /api/products/low-stock
    const allProducts = db.getProducts();
    const alerts = allProducts.filter(p => p.stock_quantity <= p.low_stock_threshold);
    setLowStockItems(alerts);
  }, [refreshKey]);

  const handleQuickRestock = (product: Product) => {
      const qtyStr = prompt(`Enter quantity to restock for ${product.name}:`, "10");
      if (!qtyStr) return;

      const qty = parseInt(qtyStr);
      if (isNaN(qty) || qty <= 0) {
          alert("Invalid quantity");
          return;
      }

      db.restockProduct(product.id, qty, 0); // 0 = keep same buy price
      setRefreshKey(prev => prev + 1); // Refresh list
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-red-100 rounded-lg text-red-600">
            <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
            <h2 className="text-2xl font-bold text-slate-800">Low Stock Alerts</h2>
            <p className="text-slate-500 text-sm">Items that are below reorder level</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
                <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">Product Details</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase">Brand</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Current Stock</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase text-right">Threshold</th>
                        <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {lowStockItems.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-4">
                                <div className="font-bold text-slate-800">{item.name}</div>
                                <div className="text-xs text-slate-500 font-mono">{item.barcode}</div>
                            </td>
                            <td className="p-4 text-sm text-slate-600">
                                {db.getBrands().find(b => b.id === item.brand_id)?.name || '-'}
                            </td>
                            <td className="p-4 text-right">
                                <span className="font-bold text-red-600">{item.stock_quantity}</span>
                                <span className="text-xs text-slate-400 ml-1">{item.unit_type}</span>
                            </td>
                            <td className="p-4 text-right text-sm text-slate-500">
                                {item.low_stock_threshold}
                            </td>
                            <td className="p-4 text-center">
                                <button 
                                    onClick={() => handleQuickRestock(item)}
                                    className="inline-flex items-center px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-sm font-medium transition-colors border border-blue-200"
                                >
                                    <PackagePlus className="w-4 h-4 mr-1.5" />
                                    Restock
                                </button>
                            </td>
                        </tr>
                    ))}
                    {lowStockItems.length === 0 && (
                        <tr>
                            <td colSpan={5} className="p-12 text-center text-slate-400 flex flex-col items-center justify-center">
                                <div className="p-4 bg-green-50 rounded-full mb-3">
                                    <RefreshCw className="w-8 h-8 text-green-500" />
                                </div>
                                <p>All stock levels are healthy!</p>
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
