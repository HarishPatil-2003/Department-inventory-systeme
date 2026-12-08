import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { InventoryProvider, useInventory } from './context/InventoryContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import StockMovementModal from './components/Modals/StockMovementModal';

// Pages
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Categories from './pages/Categories';
import StockMovements from './pages/StockMovements';
import NotFound from './pages/NotFound';

function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { stockModalState, closeStockModal } = useInventory();

  // Determine current page title
  const getPageTitle = (pathname) => {
    switch (pathname) {
      case '/':
        return 'Analytics Dashboard';
      case '/inventory':
        return 'Department Inventory';
      case '/categories':
        return 'Category Management';
      case '/stock':
        return 'Stock Movements & Audit';
      default:
        return 'DeptStock Portal';
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F3F6FC] text-[#182B49]">
      {/* Slim & Collapsible Sidebar */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          setMobileOpen={setMobileOpen}
          pageTitle={getPageTitle(location.pathname)}
        />

        <main className="flex-1 pb-12">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/stock" element={<StockMovements />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>

      {/* Global Stock Movement Modal */}
      {stockModalState.isOpen && (
        <StockMovementModal
          isOpen={stockModalState.isOpen}
          preselectedItem={stockModalState.item}
          initialType={stockModalState.initialType}
          onClose={closeStockModal}
        />
      )}

      {/* Toast Notification Container */}
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <InventoryProvider>
        <Layout />
      </InventoryProvider>
    </BrowserRouter>
  );
}
