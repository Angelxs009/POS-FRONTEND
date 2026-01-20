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
    <div className="space-y-2">
      {/* Campo de búsqueda */}
      <div className="flex gap-2">
        <input
          ref={inputRef}
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Escanear código de barras o buscar..."
          className="flex-1 px-3 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          autoFocus
        />
        <button className="px-3 py-1.5 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300">
          [Buscar]
        </button>
      </div>

      {/* Tabla de productos disponibles */}
      <div className="border border-gray-300 rounded overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-100 border-b border-gray-300">
              <th className="text-left p-1.5 font-semibold">Código</th>
              <th className="text-left p-1.5 font-semibold">Descripción</th>
              <th className="text-right p-1.5 font-semibold">P.U.</th>
            </tr>
          </thead>
          <tbody>
            {productos.length > 0 ? (
              productos.slice(0, 5).map((producto) => (
                <tr
                  key={producto.id_producto}
                  onClick={() => handleSelectProducto(producto)}
                  className="border-b border-gray-200 hover:bg-gray-50 cursor-pointer"
                >
                  <td className="p-1.5">{producto.id_producto}</td>
                  <td className="p-1.5">{producto.descripcion}</td>
                  <td className="p-1.5 text-right">{formatCurrency(producto.precio_venta)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={3} className="p-2 text-center text-gray-500 italic">
                  {loading ? 'Buscando...' : 'Busca productos para agregarlos'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Agregar cantidad */}
      {selectedProducto && (
        <div className="flex gap-2 items-center border border-blue-300 bg-blue-50 p-2 rounded">
          <span className="text-xs font-semibold">{selectedProducto.descripcion}</span>
          <div className="ml-auto flex gap-2 items-center">
            <span className="text-xs">Cant:</span>
            <input
              type="number"
              min="1"
              max={selectedProducto.saldo_actual}
              value={cantidad}
              onChange={(e) => setCantidad(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-16 px-2 py-1 border border-gray-300 rounded text-xs text-center"
            />
            <button
              onClick={handleAddToCart}
              className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
            >
              [+ Agregar]
            </button>
          </div>
        </div>
      )}

      <p className="text-[10px] text-gray-500 italic">
        💡 Escanea el código de barras o busca manualmente • ⌨️ Presiona Enter para agregar al carrito
      </p>
    </div>
  );
};
