import React, { useState, useEffect, useRef } from 'react';
import { Search, Barcode, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useScanner } from '../../hooks/useScanner';
import { useDebounce } from '../../hooks/useDebounce';
import { buscarPorCodigoBarras, buscarPorDescripcion } from '../../services/api/productoService';
import type { Producto } from '../../types/pos.types';
import { formatCurrency } from '../../utils/formatUtils';

interface ProductoSearchProps {
  onProductoSelected: (producto: Producto, cantidad: number) => void;
}

export const ProductoSearch: React.FC<ProductoSearchProps> = ({
  onProductoSelected,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [cantidad, setCantidad] = useState(1);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [selectedProducto, setSelectedProducto] = useState<Producto | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const debouncedSearch = useDebounce(searchTerm, 500);

  // Scanner detection
  const { scannedCode, resetScanner } = useScanner(async (code) => {
    await handleScan(code);
  });

  const handleScan = async (codigo: string) => {
    setLoading(true);
    try {
      const response = await buscarPorCodigoBarras(codigo);
      
      if (response.status === 'success' && response.data) {
        setSelectedProducto(response.data);
        setCantidad(1);
        toast.success(`Producto escaneado: ${response.data.descripcion}`);
      } else {
        toast.error('Producto no encontrado');
        setSelectedProducto(null);
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al buscar producto');
      setSelectedProducto(null);
    } finally {
      setLoading(false);
      resetScanner();
    }
  };

  // Búsqueda manual con debounce
  useEffect(() => {
    if (!debouncedSearch.trim() || debouncedSearch.length < 3) {
      setProductos([]);
      return;
    }

    const searchProducts = async () => {
      setLoading(true);
      try {
        const response = await buscarPorDescripcion(debouncedSearch);
        
        if (response.status === 'success' && response.data) {
          setProductos(response.data);
        } else {
          setProductos([]);
        }
      } catch (error: any) {
        setProductos([]);
      } finally {
        setLoading(false);
      }
    };

    searchProducts();
  }, [debouncedSearch]);

  const handleSelectProducto = (producto: Producto) => {
    setSelectedProducto(producto);
    setProductos([]);
    setSearchTerm('');
    setCantidad(1);
  };

  const handleAddToCart = () => {
    if (!selectedProducto) return;

    if (selectedProducto.saldo_actual < cantidad) {
      toast.error('Stock insuficiente');
      return;
    }

    onProductoSelected(selectedProducto, cantidad);
    setSelectedProducto(null);
    setCantidad(1);
    setSearchTerm('');
    
    // Refocus input for next scan
    inputRef.current?.focus();
    
    toast.success('Producto agregado al carrito');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && selectedProducto) {
      handleAddToCart();
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <Barcode className="w-5 h-5" />
        Buscar Producto
      </h2>

      <div className="space-y-4">
        <div className="relative">
          <label htmlFor="producto-search" className="block text-sm font-medium text-gray-700 mb-1">
            Escanear o buscar producto
          </label>
          <div className="relative">
            <input
              ref={inputRef}
              id="producto-search"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Escanear código de barras o buscar por nombre..."
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              autoFocus
            />
            <Search className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
          </div>

          {/* Resultados de búsqueda */}
          {productos.length > 0 && (
            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
              {productos.map((producto) => (
                <button
                  key={producto.id_producto}
                  onClick={() => handleSelectProducto(producto)}
                  className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{producto.descripcion}</p>
                      <p className="text-sm text-gray-500">{producto.marca?.nombre}</p>
                      <p className="text-xs text-gray-400">Código: {producto.id_producto}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-primary-600">
                        {formatCurrency(producto.precio_venta)}
                      </p>
                      <p className="text-sm text-gray-500">
                        Stock: {producto.saldo_actual}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Producto seleccionado */}
        {selectedProducto && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="font-semibold text-gray-900">{selectedProducto.descripcion}</p>
                <p className="text-sm text-gray-600">{selectedProducto.marca?.nombre}</p>
                <p className="text-xs text-gray-500">Stock disponible: {selectedProducto.saldo_actual}</p>
              </div>
              <p className="text-xl font-bold text-primary-600">
                {formatCurrency(selectedProducto.precio_venta)}
              </p>
            </div>

            <div className="flex gap-3 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cantidad
                </label>
                <input
                  type="number"
                  min="1"
                  max={selectedProducto.saldo_actual}
                  value={cantidad}
                  onChange={(e) => setCantidad(Math.max(1, parseInt(e.target.value) || 1))}
                  onKeyPress={handleKeyPress}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <button
                onClick={handleAddToCart}
                disabled={selectedProducto.saldo_actual === 0}
                className="px-8 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-bold shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
              >
                <Plus className="w-5 h-5" />
                Agregar al Carrito
              </button>
            </div>
          </div>
        )}

        {loading && (
          <div className="text-center py-4">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
            <p className="text-sm text-gray-500 mt-2">Buscando...</p>
          </div>
        )}
      </div>

      <div className="mt-4 text-xs text-gray-500 space-y-1">
        <p>💡 Escanea el código de barras o busca manualmente</p>
        <p>⌨️ Presiona <kbd className="px-1 py-0.5 bg-gray-100 rounded">Enter</kbd> para agregar al carrito</p>
      </div>
    </div>
  );
};
