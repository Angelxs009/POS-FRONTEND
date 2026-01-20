import React, { createContext, useContext, useState, type ReactNode } from 'react';
import type { Cliente, Carrito, User } from '../types/pos.types';

interface POSContextType {
  // Usuario actual
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  
  // Cliente actual
  currentCliente: Cliente | null;
  setCurrentCliente: (cliente: Cliente | null) => void;
  
  // Carrito actual
  currentCarrito: Carrito | null;
  setCurrentCarrito: (carrito: Carrito | null) => void;
  
  // Estados de carga
  loading: boolean;
  setLoading: (loading: boolean) => void;
  
  // Reset completo del POS para nueva venta
  resetPOS: () => void;
}

const POSContext = createContext<POSContextType | undefined>(undefined);

export const POSProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentCliente, setCurrentCliente] = useState<Cliente | null>(null);
  const [currentCarrito, setCurrentCarrito] = useState<Carrito | null>(null);
  const [loading, setLoading] = useState(false);

  const resetPOS = () => {
    setCurrentCliente(null);
    setCurrentCarrito(null);
    setLoading(false);
  };

  const value: POSContextType = {
    currentUser,
    setCurrentUser,
    currentCliente,
    setCurrentCliente,
    currentCarrito,
    setCurrentCarrito,
    loading,
    setLoading,
    resetPOS,
  };

  return <POSContext.Provider value={value}>{children}</POSContext.Provider>;
};

export const usePOS = (): POSContextType => {
  const context = useContext(POSContext);
  if (!context) {
    throw new Error('usePOS debe usarse dentro de POSProvider');
  }
  return context;
};
