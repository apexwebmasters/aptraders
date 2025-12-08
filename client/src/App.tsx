import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { POS } from './pages/POS';
import { Inventory } from './pages/Inventory';
import { SalesHistory } from './pages/SalesHistory';
import { Alerts } from './pages/Alerts';
import { Customers } from './pages/Customers';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('pos'); // Default to POS for speed
  const [targetCustomerId, setTargetCustomerId] = useState<number | null>(null);

  // Helper to jump to a specific customer on the Customers page
  const handleViewCustomer = (customerId: number) => {
    setTargetCustomerId(customerId);
    setCurrentPage('customers');
  };

  // Reset target when manually navigating away (optional, but good for cleanup)
  const handleManualNavigation = (page: string) => {
    if (page !== 'customers') setTargetCustomerId(null);
    setCurrentPage(page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'pos':
        return <POS onViewCustomer={handleViewCustomer} />;
      case 'inventory':
        return <Inventory />;
      case 'customers':
        return <Customers initialSelectedId={targetCustomerId} />;
      case 'sales':
        return <SalesHistory />;
      case 'alerts':
        return <Alerts />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activePage={currentPage} onNavigate={handleManualNavigation}>
      {renderPage()}
    </Layout>
  );
};

export default App;