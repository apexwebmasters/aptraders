
import React from 'react';
import { 
    Info, ShoppingCart, Package, Users, BarChart3, 
    Zap, Search, RefreshCcw, PauseCircle, Save, 
    Truck, Wand2, Shield, Database, HardHat 
} from 'lucide-react';

export const About: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-16">
      
      {/* --- HERO SECTION --- */}
      <div className="bg-slate-900 text-white rounded-2xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 opacity-10">
              <HardHat className="w-64 h-64 -mr-10 -mt-10" />
          </div>
          <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                  <div className="bg-orange-600 p-3 rounded-xl shadow-lg">
                      <HardHat className="w-8 h-8" />
                  </div>
                  <div>
                      <h1 className="text-4xl font-black uppercase tracking-tight">AP Traders</h1>
                      <p className="text-orange-400 font-bold uppercase tracking-widest text-sm">POS & Inventory System v2.0</p>
                  </div>
              </div>
              <p className="text-lg text-slate-300 max-w-2xl leading-relaxed">
                  A specialized management system designed for Hardware, Paint, and Construction material businesses in Hyderabad. 
                  Built to handle the unique workflows of retail counters, contractor management, and inventory tracking with support for local dialects.
              </p>
          </div>
      </div>

      {/* --- CORE FEATURES GRID --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* 1. Point of Sale (POS) */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="bg-blue-50 p-4 border-b border-blue-100 flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-blue-600" />
                  <h2 className="font-bold text-slate-800">Advanced Point of Sale</h2>
              </div>
              <div className="p-6 space-y-6">
                  <FeatureBlock 
                      icon={<Zap className="w-4 h-4 text-orange-600" />}
                      title="Quick Keys & Barcode Scanning"
                      description="Process high-volume items like Cement, M-Seal, or Tape instantly using the visual 'Quick Keys' tab or scan standard barcodes."
                  />
                  
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                      <h4 className="font-bold text-sm text-slate-700 mb-2">Dynamic Tiered Pricing</h4>
                      <p className="text-xs text-slate-600 mb-3">The system automatically switches prices based on the customer type.</p>
                      <div className="flex gap-2">
                          <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-1 rounded font-bold border border-slate-300">Retail Customer = ₹550</span>
                          <span className="text-[10px] bg-purple-100 text-purple-700 px-2 py-1 rounded font-bold border border-purple-200 flex items-center"><Shield className="w-3 h-3 mr-1"/> Contractor = ₹520</span>
                      </div>
                  </div>

                  <FeatureBlock 
                      icon={<PauseCircle className="w-4 h-4 text-amber-600" />}
                      title="Hold & Recall Carts (F4)"
                      description="Park a customer's cart if they need to go to the ATM or pick more items. Recall it instantly without losing data. Supports multiple held carts."
                  />
              </div>
          </div>

          {/* 2. Inventory & AI */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="bg-purple-50 p-4 border-b border-purple-100 flex items-center gap-2">
                  <Package className="w-5 h-5 text-purple-600" />
                  <h2 className="font-bold text-slate-800">Smart Inventory</h2>
              </div>
              <div className="p-6 space-y-6">
                  <div>
                      <div className="flex items-center gap-2 mb-1">
                          <Wand2 className="w-4 h-4 text-purple-600" />
                          <h3 className="font-bold text-slate-800 text-sm">Hyderabadi Slang Search</h3>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                          Don't know the English name? Search using local terms like 
                          <span className="font-bold text-slate-800 mx-1">'Gampa'</span>, 
                          <span className="font-bold text-slate-800 mx-1">'Khila'</span>, or 
                          <span className="font-bold text-slate-800 mx-1">'Nalla'</span>. 
                          The system uses AI tagging to map local construction slang to inventory items.
                      </p>
                  </div>

                  <FeatureBlock 
                      icon={<Truck className="w-4 h-4 text-green-600" />}
                      title="Stock Management"
                      description="Track fractional quantities (e.g., 0.5kg Nails, 2.5m Pipe). Receive 'Low Stock' alerts when items dip below their threshold."
                  />

                  <div className="flex items-center justify-between bg-red-50 border border-red-100 p-3 rounded-lg">
                      <span className="text-xs font-bold text-red-700 flex items-center"><span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span> Low Stock Alert Example</span>
                      <span className="text-xs font-bold bg-white text-red-600 px-2 py-1 rounded border border-red-200">Qty: 4</span>
                  </div>
              </div>
          </div>

          {/* 3. Financial & Customers */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="bg-green-50 p-4 border-b border-green-100 flex items-center gap-2">
                  <Users className="w-5 h-5 text-green-600" />
                  <h2 className="font-bold text-slate-800">Finance & CRM</h2>
              </div>
              <div className="p-6 space-y-6">
                  <FeatureBlock 
                      icon={<Save className="w-4 h-4 text-blue-600" />}
                      title="Khata (Credit) Management"
                      description="Maintain full credit history for contractors. Supports partial payments, credit limits, and WhatsApp payment reminders."
                  />
                  
                  <FeatureBlock 
                      icon={<RefreshCcw className="w-4 h-4 text-slate-600" />}
                      title="Sales Returns"
                      description="Handle customer returns gracefully. The system automatically restores stock quantity and adjusts the customer's credit balance."
                  />

                  <FeatureBlock 
                      icon={<BarChart3 className="w-4 h-4 text-indigo-600" />}
                      title="Profit Analysis"
                      description="Real-time calculation of Gross Profit based on historical buying price vs selling price. View daily sales trends and GSTR-1 compatible exports."
                  />
              </div>
          </div>

          {/* 4. Technical Specs */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center gap-2">
                  <Database className="w-5 h-5 text-slate-600" />
                  <h2 className="font-bold text-slate-800">System & Data</h2>
              </div>
              <div className="p-6 space-y-4">
                  <ul className="space-y-3">
                      <li className="flex items-start gap-3">
                          <span className="bg-green-100 text-green-700 p-1 rounded mt-0.5"><Database className="w-3 h-3" /></span>
                          <div>
                              <strong className="text-sm text-slate-800 block">Local Data Persistence</strong>
                              <p className="text-xs text-slate-500">Data is stored securely in the browser. It persists even if you refresh or close the tab.</p>
                          </div>
                      </li>
                      <li className="flex items-start gap-3">
                          <span className="bg-blue-100 text-blue-700 p-1 rounded mt-0.5"><Save className="w-3 h-3" /></span>
                          <div>
                              <strong className="text-sm text-slate-800 block">Backup & Restore</strong>
                              <p className="text-xs text-slate-500">Manually download a full JSON backup of your shop data from Settings to prevent data loss.</p>
                          </div>
                      </li>
                      <li className="flex items-start gap-3">
                          <span className="bg-orange-100 text-orange-700 p-1 rounded mt-0.5"><Shield className="w-3 h-3" /></span>
                          <div>
                              <strong className="text-sm text-slate-800 block">Role-Based Access</strong>
                              <p className="text-xs text-slate-500">
                                  <span className="font-bold">Staff:</span> POS & Sales only. No Cost Prices.<br/>
                                  <span className="font-bold">Admin:</span> Full Access + Reports.
                              </p>
                          </div>
                      </li>
                  </ul>
              </div>
          </div>

      </div>

      {/* --- KEYBOARD SHORTCUTS --- */}
      <div className="bg-slate-800 text-slate-300 rounded-xl p-6">
          <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Zap className="w-5 h-5 text-yellow-400"/> Pro Tips: Keyboard Shortcuts</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <ShortcutKey keyName="F2" action="Focus Search Bar" />
              <ShortcutKey keyName="F4" action="Hold / Park Cart" />
              <ShortcutKey keyName="F9" action="Pay / Complete Sale" />
              <ShortcutKey keyName="Enter" action="Add Scanned Item" />
          </div>
      </div>

      <div className="text-center text-slate-400 text-xs">
          &copy; 2024 AP Traders System. Designed for performance and ease of use.
      </div>
    </div>
  );
};

// Helper Components for Visual Consistency
const FeatureBlock: React.FC<{icon: React.ReactNode, title: string, description: string}> = ({ icon, title, description }) => (
    <div>
        <div className="flex items-center gap-2 mb-1">
            {icon}
            <h3 className="font-bold text-slate-800 text-sm">{title}</h3>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed ml-6">{description}</p>
    </div>
);

const ShortcutKey: React.FC<{keyName: string, action: string}> = ({ keyName, action }) => (
    <div className="bg-slate-700 rounded p-3 flex flex-col items-center text-center">
        <span className="bg-slate-900 text-white font-mono font-bold px-3 py-1 rounded border-b-4 border-slate-950 mb-2 text-sm">{keyName}</span>
        <span className="text-xs font-medium">{action}</span>
    </div>
);
