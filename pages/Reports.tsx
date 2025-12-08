
import React, { useState, useEffect, useMemo } from 'react';
import { db } from '../services/mockDb';
import { Sale, Product, Customer } from '../types';
import { BarChart3, TrendingUp, Users, ArrowUpRight, DollarSign, Package, AlertTriangle, FileSpreadsheet, Download, Wallet, X, Calendar, Phone, CheckCircle, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

type ReportTab = 'sales' | 'products' | 'customers' | 'tax' | 'dues';
type DateRange = 'today' | 'week' | 'month' | 'all' | 'custom';

export const Reports: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ReportTab>('sales');
  const [dateRange, setDateRange] = useState<DateRange>('month');
  
  const [customStartDate, setCustomStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [customEndDate, setCustomEndDate] = useState(new Date().toISOString().split('T')[0]);

  const [sales, setSales] = useState<Sale[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  const [selectedDebtor, setSelectedDebtor] = useState<Customer | null>(null);
  const [debtorSales, setDebtorSales] = useState<Sale[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<Sale | null>(null);

  useEffect(() => {
    setSales(db.getSales());
    setProducts(db.getProducts());
    setCustomers(db.getCustomers());
  }, []);

  const filteredSales = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    return sales.filter(s => {
        const saleDate = new Date(s.date);
        
        if (dateRange === 'today') return saleDate >= startOfToday;
        if (dateRange === 'week') {
            const lastWeek = new Date(now);
            lastWeek.setDate(now.getDate() - 7);
            return saleDate >= lastWeek;
        }
        if (dateRange === 'month') {
            const lastMonth = new Date(now);
            lastMonth.setDate(now.getDate() - 30);
            return saleDate >= lastMonth;
        }
        if (dateRange === 'custom') {
             const start = new Date(customStartDate + 'T00:00:00');
             const end = new Date(customEndDate + 'T23:59:59.999');
             return saleDate >= start && saleDate <= end;
        }
        return true;
    });
  }, [sales, dateRange, customStartDate, customEndDate]);

  const salesStats = useMemo(() => {
      let totalRevenue = 0;
      let totalCost = 0;
      let totalTax = 0;

      filteredSales.forEach(sale => {
          totalRevenue += sale.total_amount;
          totalTax += sale.gst_total;
          
          sale.items?.forEach(item => {
             const cost = item.buy_price || (products.find(p => p.id === item.product_id)?.buy_price || 0);
             totalCost += (cost * item.quantity);
          });
      });

      const grossProfit = totalRevenue - totalTax - totalCost;
      const margin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;

      const dailyDataMap = new Map<string, { date: string, revenue: number, profit: number }>();
      
      filteredSales.forEach(s => {
          const d = new Date(s.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
          const existing = dailyDataMap.get(d) || { date: d, revenue: 0, profit: 0 };
          
          let saleCost = 0;
          s.items?.forEach(item => {
              const cost = item.buy_price || (products.find(p => p.id === item.product_id)?.buy_price || 0);
              saleCost += (cost * item.quantity);
          });

          existing.revenue += s.total_amount;
          existing.profit += (s.total_amount - s.gst_total - saleCost);
          dailyDataMap.set(d, existing);
      });

      const chartData = Array.from(dailyDataMap.values()).reverse(); 

      return { totalRevenue, totalCost, grossProfit, margin, chartData, totalTax };
  }, [filteredSales, products]);

  const productPerformance = useMemo(() => {
      const perfMap = new Map<number, { id: number, name: string, qty: number, revenue: number }>();

      filteredSales.forEach(s => {
          s.items?.forEach(item => {
              const existing = perfMap.get(item.product_id) || { 
                  id: item.product_id, 
                  name: item.product_name || `Product ${item.product_id}`, 
                  qty: 0, 
                  revenue: 0 
              };
              existing.qty += item.quantity;
              existing.revenue += item.total_amount;
              perfMap.set(item.product_id, existing);
          });
      });

      return Array.from(perfMap.values()).sort((a,b) => b.revenue - a.revenue);
  }, [filteredSales]);

  const customerInsights = useMemo(() => {
      const spenderMap = new Map<number, { id: number, name: string, phone: string, totalSpent: number, salesCount: number }>();
      
      sales.forEach(s => { 
           if (filteredSales.find(fs => fs.id === s.id)) {
                const existing = spenderMap.get(s.customer_id) || { 
                    id: s.customer_id, 
                    name: s.customer_name, 
                    phone: '', 
                    totalSpent: 0, 
                    salesCount: 0 
                };
                if (!existing.phone) {
                    const c = customers.find(cust => cust.id === s.customer_id);
                    if (c) existing.phone = c.phone_number;
                }

                existing.totalSpent += s.total_amount;
                existing.salesCount += 1;
                spenderMap.set(s.customer_id, existing);
           }
      });

      const topSpenders = Array.from(spenderMap.values()).sort((a,b) => b.totalSpent - a.totalSpent);
      return { topSpenders };
  }, [filteredSales, sales, customers]);

  const duesStats = useMemo(() => {
      const debtors = customers
        .filter(c => c.current_credit_balance > 0)
        .sort((a,b) => b.current_credit_balance - a.current_credit_balance);
      
      const totalDue = debtors.reduce((sum, c) => sum + c.current_credit_balance, 0);
      
      return { debtors, totalDue, count: debtors.length };
  }, [customers]);

  const handleOpenDebtorModal = (customer: Customer) => {
      const customerSales = db.getSalesByCustomerId(customer.id);
      setSelectedDebtor(customer);
      setDebtorSales(customerSales);
      const firstDue = customerSales.find(s => s.balance_due > 0) || customerSales[0];
      setSelectedInvoice(firstDue || null);
  };

  const handleCloseDebtorModal = () => {
      setSelectedDebtor(null);
      setDebtorSales([]);
      setSelectedInvoice(null);
  };

  const taxStats = useMemo(() => {
      let totalTaxable = 0;
      let totalCGST = 0;
      let totalSGST = 0;
      
      const rateMap = new Map<number, { rate: number, taxable: number, tax: number }>();

      filteredSales.forEach(s => {
          s.items?.forEach(item => {
              totalTaxable += item.taxable_amount;
              totalCGST += item.cgst_amount;
              totalSGST += item.sgst_amount;

              const existing = rateMap.get(item.gst_rate) || { rate: item.gst_rate, taxable: 0, tax: 0 };
              existing.taxable += item.taxable_amount;
              existing.tax += (item.cgst_amount + item.sgst_amount);
              rateMap.set(item.gst_rate, existing);
          });
      });

      return { 
          totalTaxable, 
          totalCGST, 
          totalSGST, 
          totalTax: totalCGST + totalSGST,
          breakdown: Array.from(rateMap.values()).sort((a,b) => a.rate - b.rate)
      };
  }, [filteredSales]);

  const handleExportGSTR1 = () => {
    const headers = [
        'Invoice Date', 'Invoice No', 'Customer Name', 'Customer GSTIN', 'State (POS)',
        'HSN Code', 'Item Description', 'Quantity', 'Unit', 'Taxable Value',
        'GST Rate (%)', 'CGST Amount', 'SGST Amount', 'Total Invoice Value'
    ];

    const rows = filteredSales.flatMap(sale => {
        const customer = customers.find(c => c.id === sale.customer_id);
        const customerGstin = customer?.gstin || '';
        const pos = '36-Telangana';

        return (sale.items || []).map(item => {
            const product = products.find(p => p.id === item.product_id);
            const unit = product?.unit_type || 'PCS';
            const safeName = (item.product_name || '').replace(/,/g, ' '); 
            const safeCust = (sale.customer_name || '').replace(/,/g, ' ');

            return [
                new Date(sale.date).toLocaleDateString('en-IN'),
                `INV-${sale.id.toString().slice(-6)}`,
                safeCust,
                customerGstin,
                pos,
                item.hsn_code || '',
                safeName,
                item.quantity,
                unit.toUpperCase(),
                item.taxable_amount.toFixed(2),
                item.gst_rate,
                item.cgst_amount.toFixed(2),
                item.sgst_amount.toFixed(2),
                item.total_amount.toFixed(2)
            ].join(',');
        });
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    const dateStr = new Date().toISOString().slice(0,10);
    link.setAttribute('download', `GSTR1_Export_APTraders_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-blue-600"/> Analytics & Reports
          </h2>
          <p className="text-slate-500 text-sm">Comprehensive insights into your business performance</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 items-end sm:items-center">
            {dateRange === 'custom' && activeTab !== 'dues' && (
                <div className="flex gap-2 items-center bg-white p-1 rounded-lg border border-slate-200 shadow-sm animate-in fade-in slide-in-from-right-4">
                    <input 
                        type="date" 
                        value={customStartDate} 
                        onChange={e => setCustomStartDate(e.target.value)}
                        className="text-xs border-none outline-none text-slate-600 font-medium bg-transparent"
                    />
                    <span className="text-slate-400 font-bold">-</span>
                     <input 
                        type="date" 
                        value={customEndDate} 
                        onChange={e => setCustomEndDate(e.target.value)}
                        className="text-xs border-none outline-none text-slate-600 font-medium bg-transparent"
                    />
                </div>
            )}
            
            {activeTab !== 'dues' && (
            <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm overflow-x-auto max-w-full">
                {(['today', 'week', 'month', 'all', 'custom'] as const).map((r) => (
                    <button
                        key={r}
                        onClick={() => setDateRange(r)}
                        className={`px-4 py-1.5 text-sm font-medium rounded-md capitalize transition-all whitespace-nowrap ${
                            dateRange === r ? 'bg-blue-100 text-blue-700' : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                        {r}
                    </button>
                ))}
            </div>
            )}
        </div>
      </div>

      <div className="flex border-b border-slate-200 overflow-x-auto">
         <button 
            onClick={() => setActiveTab('sales')}
            className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'sales' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
         >
             <TrendingUp className="w-4 h-4" /> Sales Analysis
         </button>
         <button 
            onClick={() => setActiveTab('dues')}
            className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'dues' ? 'border-orange-600 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
         >
             <Wallet className="w-4 h-4" /> Outstanding Dues
         </button>
         <button 
            onClick={() => setActiveTab('products')}
            className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'products' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
         >
             <Package className="w-4 h-4" /> Product Performance
         </button>
         <button 
            onClick={() => setActiveTab('customers')}
            className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'customers' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
         >
             <Users className="w-4 h-4" /> Customer Insights
         </button>
         <button 
            onClick={() => setActiveTab('tax')}
            className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'tax' ? 'border-green-600 text-green-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
         >
             <FileSpreadsheet className="w-4 h-4" /> Tax & GSTR-1
         </button>
      </div>

      {activeTab === 'sales' && (
        <div className="space-y-6 animate-in fade-in duration-300">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-slate-500 text-xs font-bold uppercase mb-1">Total Revenue</div>
                    <div className="text-2xl font-bold text-slate-800">₹{salesStats.totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                    <div className="text-xs text-green-600 flex items-center mt-1"><ArrowUpRight className="w-3 h-3 mr-1" /> Gross Sales</div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-slate-500 text-xs font-bold uppercase mb-1">Est. Gross Profit</div>
                    <div className="text-2xl font-bold text-green-600">₹{salesStats.grossProfit.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                    <div className="text-xs text-slate-400 mt-1">Revenue - Tax - Cost</div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-slate-500 text-xs font-bold uppercase mb-1">Profit Margin</div>
                    <div className="text-2xl font-bold text-blue-600">{salesStats.margin.toFixed(1)}%</div>
                    <div className="text-xs text-slate-400 mt-1">Avg. Margin per Sale</div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-slate-500 text-xs font-bold uppercase mb-1">Transactions</div>
                    <div className="text-2xl font-bold text-slate-800">{filteredSales.length}</div>
                    <div className="text-xs text-slate-400 mt-1">In selected period</div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-4">Revenue vs Profit Trend</h3>
                <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={salesStats.chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                            <Tooltip 
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                cursor={{fill: '#f1f5f9'}}
                            />
                            <Legend />
                            <Bar dataKey="revenue" name="Revenue (₹)" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={50} />
                            <Bar dataKey="profit" name="Profit (₹)" fill="#22c55e" radius={[4, 4, 0, 0]} maxBarSize={50} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
      )}

      {activeTab === 'dues' && (
          <div className="space-y-6 animate-in fade-in duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-900 p-6 rounded-xl shadow-lg text-white">
                      <div className="text-slate-400 text-xs font-bold uppercase mb-2">Total Collectible Amount</div>
                      <div className="text-4xl font-black text-orange-500">₹{duesStats.totalDue.toLocaleString()}</div>
                      <div className="text-sm text-slate-400 mt-2 flex items-center"><AlertTriangle className="w-4 h-4 mr-1 text-orange-500"/> Pending market credits</div>
                  </div>
                  <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                      <div className="text-slate-500 text-xs font-bold uppercase mb-2">Customers with Dues</div>
                      <div className="text-4xl font-black text-slate-800">{duesStats.count}</div>
                      <div className="text-sm text-slate-400 mt-2">Accounts requiring attention</div>
                  </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-4 border-b bg-slate-50">
                      <h3 className="font-bold text-slate-800">Accounts Receivable</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[600px]">
                        <thead className="bg-white text-slate-500 text-sm border-b">
                            <tr>
                                <th className="p-4 font-bold">Customer Name</th>
                                <th className="p-4 font-bold text-right">Contact</th>
                                <th className="p-4 font-bold text-right">Due Amount</th>
                                <th className="p-4 font-bold text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {duesStats.debtors.map(c => (
                                <tr key={c.id} onClick={() => handleOpenDebtorModal(c)} className="hover:bg-orange-50 cursor-pointer transition-colors group">
                                    <td className="p-4 font-bold text-slate-800 group-hover:text-orange-700">{c.name}</td>
                                    <td className="p-4 text-right text-slate-600">{c.phone_number}</td>
                                    <td className="p-4 text-right font-black text-red-600">₹{c.current_credit_balance.toLocaleString()}</td>
                                    <td className="p-4 text-center">
                                        <button className="text-xs bg-slate-100 group-hover:bg-white border border-slate-200 px-3 py-1.5 rounded-lg font-bold text-slate-600 transition-colors">
                                            View Details
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {duesStats.debtors.length === 0 && (
                                <tr><td colSpan={4} className="p-8 text-center text-slate-400">Great news! No outstanding dues.</td></tr>
                            )}
                        </tbody>
                    </table>
                  </div>
              </div>
          </div>
      )}

      {activeTab === 'products' && (
          <div className="space-y-6 animate-in fade-in duration-300">
               <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                   <div className="p-4 border-b bg-slate-50 flex justify-between items-center">
                       <h3 className="font-bold text-slate-800">Top Performing Products</h3>
                       <span className="text-xs text-slate-500 bg-white px-2 py-1 rounded border">Sorted by Revenue</span>
                   </div>
                   <div className="overflow-x-auto">
                       <table className="w-full text-left text-sm min-w-[700px]">
                           <thead className="bg-white text-slate-500 border-b">
                               <tr>
                                   <th className="p-4 font-bold">#</th>
                                   <th className="p-4 font-bold">Product Name</th>
                                   <th className="p-4 font-bold text-right">Units Sold</th>
                                   <th className="p-4 font-bold text-right">Revenue Generated</th>
                                   <th className="p-4 font-bold text-right">Contribution</th>
                               </tr>
                           </thead>
                           <tbody className="divide-y divide-slate-50">
                               {productPerformance.slice(0, 20).map((p, idx) => (
                                   <tr key={p.id} className="hover:bg-slate-50">
                                       <td className="p-4 text-slate-400 font-mono w-12">{idx + 1}</td>
                                       <td className="p-4 font-medium text-slate-800">{p.name}</td>
                                       <td className="p-4 text-right text-slate-600">{p.qty}</td>
                                       <td className="p-4 text-right font-bold text-slate-800">₹{p.revenue.toLocaleString()}</td>
                                       <td className="p-4 text-right text-slate-500">
                                           {((p.revenue / (salesStats.totalRevenue || 1)) * 100).toFixed(1)}%
                                       </td>
                                   </tr>
                               ))}
                               {productPerformance.length === 0 && (
                                   <tr><td colSpan={5} className="p-8 text-center text-slate-400">No sales data for this period.</td></tr>
                               )}
                           </tbody>
                       </table>
                   </div>
               </div>
          </div>
      )}

      {activeTab === 'customers' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in duration-300">
               <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                   <div className="p-4 border-b bg-slate-50">
                       <h3 className="font-bold text-slate-800">Top Customers (by Revenue)</h3>
                   </div>
                   <div className="overflow-x-auto">
                       <table className="w-full text-left text-sm min-w-[500px]">
                           <thead className="bg-white text-slate-500 border-b">
                               <tr>
                                   <th className="p-3 font-bold">Customer</th>
                                   <th className="p-3 font-bold text-right">Sales Count</th>
                                   <th className="p-3 font-bold text-right">Total Spent</th>
                               </tr>
                           </thead>
                           <tbody className="divide-y divide-slate-50">
                               {customerInsights.topSpenders.slice(0, 10).map((c) => (
                                   <tr key={c.id} className="hover:bg-slate-50">
                                       <td className="p-3">
                                           <div className="font-medium text-slate-800">{c.name}</div>
                                           <div className="text-xs text-slate-400">{c.phone}</div>
                                       </td>
                                       <td className="p-3 text-right text-slate-600">{c.salesCount}</td>
                                       <td className="p-3 text-right font-bold text-blue-600">₹{c.totalSpent.toLocaleString()}</td>
                                   </tr>
                               ))}
                               {customerInsights.topSpenders.length === 0 && (
                                   <tr><td colSpan={3} className="p-6 text-center text-slate-400">No data available.</td></tr>
                               )}
                           </tbody>
                       </table>
                   </div>
               </div>
          </div>
      )}

      {activeTab === 'tax' && (
        <div className="space-y-6 animate-in fade-in duration-300">
           <div className="bg-gradient-to-r from-slate-800 to-slate-900 text-white p-6 rounded-xl shadow-lg flex flex-col md:flex-row justify-between items-center gap-4">
               <div>
                   <h3 className="text-xl font-bold flex items-center gap-2"><FileSpreadsheet className="w-6 h-6 text-green-400"/> GSTR-1 Data Export</h3>
                   <p className="text-slate-300 text-sm mt-1">Generate a CSV file of all sales compatible with GST Offline Tool or Accountant's software.</p>
               </div>
               <button 
                  onClick={handleExportGSTR1}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-bold shadow-lg flex items-center transition-all transform hover:scale-105"
               >
                   <Download className="w-5 h-5 mr-2" />
                   Download Sales CSV
               </button>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-slate-500 text-xs font-bold uppercase mb-1">Total Taxable Value</div>
                    <div className="text-xl font-bold text-slate-800">₹{taxStats.totalTaxable.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                    <div className="text-xs text-slate-400 mt-1">Excluding Tax</div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-slate-500 text-xs font-bold uppercase mb-1">Total Output CGST</div>
                    <div className="text-xl font-bold text-blue-600">₹{taxStats.totalCGST.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                    <div className="text-xs text-slate-400 mt-1">Central Tax</div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-slate-500 text-xs font-bold uppercase mb-1">Total Output SGST</div>
                    <div className="text-xl font-bold text-blue-600">₹{taxStats.totalSGST.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                    <div className="text-xs text-slate-400 mt-1">State Tax</div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-slate-500 text-xs font-bold uppercase mb-1">Total Tax Liability</div>
                    <div className="text-xl font-bold text-red-600">₹{taxStats.totalTax.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
                    <div className="text-xs text-slate-400 mt-1">To be paid</div>
                </div>
           </div>

           <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
               <div className="p-4 border-b bg-slate-50">
                   <h3 className="font-bold text-slate-800">Tax Breakdown by GST Rate</h3>
               </div>
               <div className="overflow-x-auto">
                   <table className="w-full text-left text-sm min-w-[600px]">
                       <thead className="bg-white text-slate-500 border-b">
                           <tr>
                               <th className="p-4 font-bold">GST Rate</th>
                               <th className="p-4 font-bold text-right">Taxable Amount</th>
                               <th className="p-4 font-bold text-right">CGST</th>
                               <th className="p-4 font-bold text-right">SGST</th>
                               <th className="p-4 font-bold text-right">Total Tax</th>
                           </tr>
                       </thead>
                       <tbody className="divide-y divide-slate-50">
                           {taxStats.breakdown.map((row) => (
                               <tr key={row.rate} className="hover:bg-slate-50">
                                   <td className="p-4 font-bold text-slate-800">{row.rate}%</td>
                                   <td className="p-4 text-right text-slate-600">₹{row.taxable.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                                   <td className="p-4 text-right text-slate-600">₹{(row.tax/2).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                                   <td className="p-4 text-right text-slate-600">₹{(row.tax/2).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                                   <td className="p-4 text-right font-bold text-blue-600">₹{row.tax.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                               </tr>
                           ))}
                           {taxStats.breakdown.length === 0 && (
                               <tr><td colSpan={5} className="p-8 text-center text-slate-400">No tax data for this period.</td></tr>
                           )}
                       </tbody>
                   </table>
               </div>
           </div>
        </div>
      )}

      {selectedDebtor && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
              <div className="bg-white w-full max-w-6xl h-[90vh] rounded-2xl shadow-2xl flex flex-col md:flex-row overflow-hidden">
                  
                  <div className="w-full md:w-2/3 flex flex-col bg-slate-50 border-r border-slate-200 order-2 md:order-1 h-1/2 md:h-full">
                      {selectedInvoice ? (
                          <>
                            <div className="p-4 md:p-6 border-b bg-white">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h3 className="text-lg md:text-xl font-bold text-slate-800">Invoice #{selectedInvoice.id.toString().slice(-6)}</h3>
                                        <p className="text-slate-500 text-sm flex items-center gap-2 mt-1">
                                            <Calendar className="w-4 h-4" /> {new Date(selectedInvoice.date).toLocaleDateString()}
                                            <span className="hidden md:inline-flex items-center gap-2"><Clock className="w-4 h-4" /> {new Date(selectedInvoice.date).toLocaleTimeString()}</span>
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <div className={`text-xs md:text-sm font-bold px-3 py-1 rounded-full inline-block ${
                                            selectedInvoice.balance_due > 0 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                                        }`}>
                                            {selectedInvoice.balance_due > 0 ? 'Payment Pending' : 'Fully Paid'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex-1 overflow-y-auto p-4 md:p-6">
                                <table className="w-full text-sm text-left mb-6">
                                    <thead className="bg-slate-200 text-slate-600 font-bold uppercase text-xs">
                                        <tr>
                                            <th className="p-3 rounded-l-lg">Item</th>
                                            <th className="p-3 text-right">Qty</th>
                                            <th className="p-3 text-right hidden md:table-cell">Rate</th>
                                            <th className="p-3 text-right rounded-r-lg">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                        {selectedInvoice.items?.map((item, idx) => (
                                            <tr key={idx}>
                                                <td className="p-3 font-medium text-slate-800">{item.product_name}</td>
                                                <td className="p-3 text-right text-slate-600">{item.quantity}</td>
                                                <td className="p-3 text-right text-slate-600 hidden md:table-cell">{(item.total_amount / item.quantity).toFixed(2)}</td>
                                                <td className="p-3 text-right font-bold text-slate-800">₹{item.total_amount.toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                <div className="flex justify-end">
                                    <div className="w-full md:w-1/2 bg-white p-4 rounded-xl border border-slate-200 space-y-2">
                                        <div className="flex justify-between text-slate-500">
                                            <span>Subtotal</span>
                                            <span>₹{(selectedInvoice.total_amount - selectedInvoice.gst_total).toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between text-slate-500 border-b border-slate-100 pb-2">
                                            <span>Tax (GST)</span>
                                            <span>₹{selectedInvoice.gst_total.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between text-lg font-bold text-slate-800">
                                            <span>Invoice Total</span>
                                            <span>₹{selectedInvoice.total_amount.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between text-slate-600">
                                            <span>Paid Amount</span>
                                            <span>₹{(selectedInvoice.total_amount - selectedInvoice.balance_due).toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between text-xl font-black text-red-600 pt-2 border-t border-slate-100">
                                            <span>Balance Due</span>
                                            <span>₹{selectedInvoice.balance_due.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                          </>
                      ) : (
                          <div className="flex-1 flex items-center justify-center text-slate-400">
                              <p>Select an invoice from the list to view details</p>
                          </div>
                      )}
                  </div>

                  <div className="w-full md:w-1/3 bg-white flex flex-col order-1 md:order-2 h-1/2 md:h-full border-b md:border-b-0">
                      <div className="p-4 md:p-6 bg-slate-900 text-white flex justify-between items-start">
                          <div>
                              <h2 className="text-lg md:text-xl font-bold">{selectedDebtor.name}</h2>
                              <div className="text-slate-400 text-sm flex items-center gap-2 mt-1">
                                  <Phone className="w-3 h-3" /> {selectedDebtor.phone_number}
                              </div>
                          </div>
                          <button onClick={handleCloseDebtorModal} className="text-slate-400 hover:text-white"><X className="w-6 h-6"/></button>
                      </div>
                      
                      <div className="p-4 md:p-6 bg-orange-50 border-b border-orange-100">
                          <div className="text-xs font-bold text-orange-800 uppercase tracking-wide mb-1">Total Outstanding Balance</div>
                          <div className="text-2xl md:text-3xl font-black text-orange-600">₹{selectedDebtor.current_credit_balance.toLocaleString()}</div>
                      </div>

                      <div className="flex-1 overflow-y-auto">
                          <div className="p-4 text-xs font-bold text-slate-400 uppercase bg-slate-50 border-b">Transaction History</div>
                          {debtorSales.map(sale => (
                              <button 
                                key={sale.id}
                                onClick={() => setSelectedInvoice(sale)}
                                className={`w-full text-left p-4 border-b border-slate-100 hover:bg-slate-50 transition-colors flex justify-between items-center ${
                                    selectedInvoice?.id === sale.id ? 'bg-blue-50 border-l-4 border-l-blue-600' : ''
                                }`}
                              >
                                  <div>
                                      <div className="font-bold text-slate-800">#{sale.id.toString().slice(-6)}</div>
                                      <div className="text-xs text-slate-500 mt-1">{new Date(sale.date).toLocaleDateString()}</div>
                                  </div>
                                  <div className="text-right">
                                      <div className="font-bold text-slate-800">₹{sale.total_amount.toFixed(0)}</div>
                                      {sale.balance_due > 0 && (
                                          <div className="text-xs font-bold text-red-600">Due: ₹{sale.balance_due.toFixed(0)}</div>
                                      )}
                                  </div>
                              </button>
                          ))}
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
