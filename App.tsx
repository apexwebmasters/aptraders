
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { POS } from './pages/POS';
import { Inventory } from './pages/Inventory';
import { SalesHistory } from './pages/SalesHistory';
import { Alerts } from './pages/Alerts';
import { Customers } from './pages/Customers';
import { Settings } from './pages/Settings';
import { Quotations } from './pages/Quotations';
import { Reports } from './pages/Reports';
import { UserManagement } from './pages/UserManagement'; 
import { Login } from './pages/Login'; 
import { Suppliers } from './pages/Suppliers'; 
import { PurchaseEntry } from './pages/PurchaseEntry';
import { About } from './pages/About'; 
import { db } from './services/mockDb';
import { Quotation, CartItem, Customer, User, UserRole } from './types';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState('pos');
  const [targetCustomerId, setTargetCustomerId] = useState<number | null>(null);
  const [quoteToLoad, setQuoteToLoad] = useState<{customer: Customer, items: CartItem[]} | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('ap_current_user');
    if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (user: User) => {
      setCurrentUser(user);
      localStorage.setItem('ap_current_user', JSON.stringify(user));
      if (user.role === UserRole.STAFF) {
          setCurrentPage('pos');
      } else {
          setCurrentPage('dashboard');
      }
  };

  const handleLogout = () => {
      setCurrentUser(null);
      localStorage.removeItem('ap_current_user');
      setCurrentPage('pos');
  };

  const handleViewCustomer = (customerId: number) => {
    setTargetCustomerId(customerId);
    setCurrentPage('customers');
  };

  const handleLoadQuoteToPos = (quote: Quotation) => {
      const customer = db.getCustomerById(quote.customer_id);
      if (customer) {
          setQuoteToLoad({
              customer: customer,
              items: quote.items
          });
          setCurrentPage('pos');
      }
  };

  const handleManualNavigation = (page: string) => {
    if (page !== 'customers') setTargetCustomerId(null);
    if (page !== 'pos') setQuoteToLoad(null); 
    setCurrentPage(page);
  };

  const renderPage = () => {
    if (!currentUser) return null;

    const role = currentUser.role;

    switch (currentPage) {
      case 'dashboard':
        return (role === UserRole.SUPER_ADMIN || role === UserRole.ADMIN) ? <Dashboard /> : <AccessDenied />;
      
      case 'pos':
        return <POS 
            onViewCustomer={handleViewCustomer} 
            initialData={quoteToLoad}
            onClearInitialData={() => setQuoteToLoad(null)}
        />;
      
      case 'quotations':
        return <Quotations onLoadQuote={handleLoadQuoteToPos} />;
      
      case 'inventory':
        return <Inventory currentUser={currentUser} />; 
      
      case 'customers':
        return <Customers initialSelectedId={targetCustomerId} />;
      
      case 'suppliers':
        return (role === UserRole.SUPER_ADMIN || role === UserRole.ADMIN) ? <Suppliers /> : <AccessDenied />;

      case 'inward_stock':
        return (role === UserRole.SUPER_ADMIN || role === UserRole.ADMIN) ? <PurchaseEntry /> : <AccessDenied />;

      case 'sales':
        return (role === UserRole.SUPER_ADMIN || role === UserRole.ADMIN) ? <SalesHistory /> : <AccessDenied />;
      
      case 'reports':
        return (role === UserRole.SUPER_ADMIN || role === UserRole.ADMIN) ? <Reports /> : <AccessDenied />;
      
      case 'alerts':
        return <Alerts />;
      
      case 'settings':
        return (role !== UserRole.STAFF) ? <Settings /> : <AccessDenied />;
      
      case 'users':
         return (role === UserRole.SUPER_ADMIN) ? <UserManagement /> : <AccessDenied />;

      case 'about':
         return <About />;

      default:
        return (role === UserRole.STAFF) ? <POS /> : <Dashboard />;
    }
  };

  if (!currentUser) {
      return <Login onLogin={handleLogin} />;
  }

  return (
    <Layout 
        activePage={currentPage} 
        onNavigate={handleManualNavigation} 
        currentUser={currentUser}
        onLogout={handleLogout}
    >
      {renderPage()}
    </Layout>
  );
};

const AccessDenied = () => (
    <div className="h-full flex flex-col items-center justify-center text-slate-500">
        <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
        <p>You do not have permission to view this page.</p>
    </div>
);

export default App;
