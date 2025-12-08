
import React from 'react';
import { LayoutGrid, ShoppingCart, Package, FileText, Settings, Menu, AlertTriangle, Users, ClipboardList, BarChart3, Shield, LogOut, Truck, Import, HardHat, Info } from 'lucide-react';
import { User, UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activePage: string;
  onNavigate: (page: string) => void;
  currentUser: User;
  onLogout: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activePage, onNavigate, currentUser, onLogout }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  // Define All Items
  const allNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid, roles: [UserRole.SUPER_ADMIN, UserRole.ADMIN] },
    { id: 'pos', label: 'Point of Sale', icon: ShoppingCart, roles: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.STAFF] },
    { id: 'inward_stock', label: 'Purchase Entry', icon: Import, roles: [UserRole.SUPER_ADMIN, UserRole.ADMIN] }, 
    { id: 'quotations', label: 'Quotations', icon: ClipboardList, roles: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.STAFF] },
    { id: 'inventory', label: 'Inventory', icon: Package, roles: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.STAFF] },
    { id: 'customers', label: 'Customers', icon: Users, roles: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.STAFF] },
    { id: 'suppliers', label: 'Suppliers', icon: Truck, roles: [UserRole.SUPER_ADMIN, UserRole.ADMIN] }, 
    { id: 'sales', label: 'Sales History', icon: FileText, roles: [UserRole.SUPER_ADMIN, UserRole.ADMIN] }, 
    { id: 'reports', label: 'Reports', icon: BarChart3, roles: [UserRole.SUPER_ADMIN, UserRole.ADMIN] }, 
    { id: 'alerts', label: 'Stock Alerts', icon: AlertTriangle, roles: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.STAFF] },
    { id: 'about', label: 'About & Guide', icon: Info, roles: [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.STAFF] },
    { id: 'users', label: 'User Mgmt', icon: Shield, roles: [UserRole.SUPER_ADMIN] },
  ];

  // Filter based on user role
  const navItems = allNavItems.filter(item => item.roles.includes(currentUser.role));

  const canSeeSettings = currentUser.role !== UserRole.STAFF;

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-300 shadow-2xl z-20 border-r border-slate-800">
        <div className="p-6 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-3">
             <div className="bg-orange-600 p-1.5 rounded">
                <HardHat className="w-6 h-6 text-white" />
             </div>
             <div>
                <h1 className="text-xl font-black text-white uppercase tracking-tight leading-none">
                    AP Traders
                </h1>
                <p className="text-[10px] text-orange-500 font-bold uppercase tracking-wider mt-1">Building Material</p>
             </div>
          </div>
        </div>
        
        {/* User Profile Snippet */}
        <div className="px-6 py-4 bg-slate-900 border-b border-slate-800 flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-slate-700 border border-slate-600 flex items-center justify-center font-bold text-white text-sm">
                {currentUser.full_name.charAt(0)}
            </div>
            <div className="overflow-hidden">
                <p className="text-sm font-bold text-slate-200 truncate">{currentUser.full_name}</p>
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wide">{currentUser.role.replace('_', ' ')}</p>
            </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto no-scrollbar">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex items-center w-full px-4 py-3 rounded transition-all duration-200 group ${
                activePage === item.id 
                  ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/20' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon className={`w-5 h-5 mr-3 transition-colors ${activePage === item.id ? 'text-white' : 'text-slate-500 group-hover:text-white'}`} />
              <span className="font-bold text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-950 space-y-2">
          {canSeeSettings && (
              <button 
                onClick={() => onNavigate('settings')}
                className={`flex items-center w-full px-4 py-2 rounded transition-all duration-200 ${
                    activePage === 'settings' ? 'text-white bg-slate-800' : 'text-slate-500 hover:text-white'
                }`}
              >
                <Settings className="w-4 h-4 mr-2" />
                <span className="text-xs font-bold uppercase">Settings</span>
              </button>
          )}
          <button 
             onClick={onLogout}
             className="flex items-center w-full px-4 py-2 text-red-400 hover:text-red-300 hover:bg-slate-900 rounded transition-all"
          >
             <LogOut className="w-4 h-4 mr-2" />
             <span className="text-xs font-bold uppercase">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full bg-slate-900 text-white z-50 p-4 flex justify-between items-center shadow-md border-b border-orange-600">
        <div className="flex items-center gap-3">
             <div className="bg-orange-600 p-1 rounded"><HardHat className="w-5 h-5"/></div>
             <h1 className="text-lg font-black uppercase tracking-tight">AP Traders</h1>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-slate-900 z-40 pt-20 px-4 md:hidden overflow-y-auto">
           {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                setIsMobileMenuOpen(false);
              }}
              className={`flex items-center w-full px-4 py-4 mb-2 rounded border border-slate-700 ${
                activePage === item.id ? 'bg-orange-600 text-white border-orange-600' : 'text-slate-300 bg-slate-800'
              }`}
            >
              <item.icon className="w-5 h-5 mr-3" />
              <span className="text-lg font-bold">{item.label}</span>
            </button>
          ))}
          
          <div className="border-t border-slate-700 mt-4 pt-4">
              {canSeeSettings && (
                <button
                    onClick={() => {
                        onNavigate('settings');
                        setIsMobileMenuOpen(false);
                    }}
                    className="flex items-center w-full px-4 py-4 mb-2 rounded text-slate-400"
                    >
                    <Settings className="w-5 h-5 mr-3" />
                    <span className="text-lg font-bold">Settings</span>
                </button>
              )}
               <button
                    onClick={onLogout}
                    className="flex items-center w-full px-4 py-4 mb-2 rounded text-red-400"
                >
                    <LogOut className="w-5 h-5 mr-3" />
                    <span className="text-lg font-bold">Sign Out</span>
                </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden md:relative pt-16 md:pt-0 bg-gray-100">
        <div className="flex-1 overflow-auto no-scrollbar p-4 md:p-6">
          {children}
        </div>
      </main>
    </div>
  );
};
