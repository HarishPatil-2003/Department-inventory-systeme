import React, { createContext, useContext, useState, useCallback } from 'react';

const InventoryContext = createContext(null);

export const InventoryProvider = ({ children }) => {
  const [refreshKey, setRefreshKey] = useState(0);
  const [toasts, setToasts] = useState([]);

  // Active modal state
  const [stockModalState, setStockModalState] = useState({ isOpen: false, item: null, initialType: 'IN' });
  const [addItemModalOpen, setAddItemModalOpen] = useState(false);
  const [selectedItemDetails, setSelectedItemDetails] = useState(null);

  // Trigger global data refresh
  const triggerRefresh = useCallback(() => {
    setRefreshKey(prev => prev + 1);
  }, []);

  // Toast notification dispatcher
  const showToast = useCallback((message, type = 'success', duration = 4000) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Modal openers
  const openStockModal = useCallback((item = null, initialType = 'IN') => {
    setStockModalState({ isOpen: true, item, initialType });
  }, []);

  const closeStockModal = useCallback(() => {
    setStockModalState({ isOpen: false, item: null, initialType: 'IN' });
  }, []);

  const openAddItemModal = useCallback(() => {
    setAddItemModalOpen(true);
  }, []);

  const closeAddItemModal = useCallback(() => {
    setAddItemModalOpen(false);
  }, []);

  const viewItemDetails = useCallback((item) => {
    setSelectedItemDetails(item);
  }, []);

  const closeItemDetails = useCallback(() => {
    setSelectedItemDetails(null);
  }, []);

  return (
    <InventoryContext.Provider
      value={{
        refreshKey,
        triggerRefresh,
        toasts,
        showToast,
        removeToast,
        stockModalState,
        openStockModal,
        closeStockModal,
        addItemModalOpen,
        openAddItemModal,
        closeAddItemModal,
        selectedItemDetails,
        viewItemDetails,
        closeItemDetails
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};

