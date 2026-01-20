import React, { useState } from 'react';
import { Minus, Plus, Trash2, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import type { Carrito } from '../../types/pos.types';
import { modificarCantidad, eliminarProducto } from '../../services/api/carritoService';
import { formatCurrency } from '../../utils/formatUtils';

interface CarritoTableProps {
  carrito: Carrito | null;
  onUpdate: (carrito: Carrito) => void;
}

const IVA_RATE = parseFloat(import.meta.env.VITE_IVA_RATE || '0.15');

export const CarritoTable: React.FC<CarritoTableProps> = ({ carrito, onUpdate }) => {
  const [updating, setUpdating] = useState<string | null>(null);

  if (!carrito || carrito.carrito_detalle.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-500">El carrito está vacío</p>
        <p className="text-sm text-gray-400 mt-2">Escanea o busca productos para agregar</p>
      </div>
    );
  }

  const handleUpdateCantidad = async (idProducto: string, nuevaCantidad: number) => {
    if (nuevaCantidad < 1) return;

    setUpdating(idProducto);
    try {
      const response = await modificarCantidad(carrito.id_carrito, idProducto, nuevaCantidad);
      
      if (response.status === 'success' && response.data) {
        onUpdate(response.data);
      } else {
        toast.error(response.message || 'Error al actualizar cantidad');
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al actualizar cantidad');
    } finally {
      setUpdating(null);
    }
  };

  const handleEliminar = async (idProducto: string) => {
    if (!confirm('¿Eliminar este producto del carrito?')) return;

    setUpdating(idProducto);
    try {
      const response = await eliminarProducto(carrito.id_carrito, idProducto);
      
      if (response.status === 'success' && response.data) {
        onUpdate(response.data);
        toast.success('Producto eliminado');
      } else {
        toast.error(response.message || 'Error al eliminar producto');
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al eliminar producto');
    } finally {
      setUpdating(null);
    }
  };

  const valorIVA = carrito.subtotal * IVA_RATE;

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <ShoppingCart className="w-5 h-5" />
          Carrito de Compras
        </h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Producto
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                Precio
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                Cantidad
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                Subtotal
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {carrito.carrito_detalle.map((item) => (
              <tr key={item.id_producto} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div>
                    <p className="font-medium text-gray-900">
                      {item.producto?.descripcion || item.id_producto}
                    </p>
                    <p className="text-sm text-gray-500">
                      {item.producto?.marca?.nombre}
                    </p>
                  </div>
                </td>
                <td className="px-6 py-4 text-right text-gray-900">
                  {formatCurrency(item.precio_unitario)}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => handleUpdateCantidad(item.id_producto, item.cantidad - 1)}
                      disabled={updating === item.id_producto || item.cantidad <= 1}
                      className="p-1 rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-12 text-center font-medium">{item.cantidad}</span>
                    <button
                      onClick={() => handleUpdateCantidad(item.id_producto, item.cantidad + 1)}
                      disabled={updating === item.id_producto}
                      className="p-1 rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </td>
                <td className="px-6 py-4 text-right font-semibold text-gray-900">
                  {formatCurrency(item.subtotal)}
                </td>
                <td className="px-6 py-4 text-center">
                  <button
                    onClick={() => handleEliminar(item.id_producto)}
                    disabled={updating === item.id_producto}
                    className="p-2 text-red-600 hover:bg-red-50 rounded disabled:opacity-50"
                    title="Eliminar producto"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Subtotal:</span>
          <span className="font-medium">{formatCurrency(carrito.subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">IVA ({(IVA_RATE * 100).toFixed(0)}%):</span>
          <span className="font-medium">{formatCurrency(valorIVA)}</span>
        </div>
        <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-300">
          <span>TOTAL:</span>
          <span className="text-primary-600">{formatCurrency(carrito.total)}</span>
        </div>
      </div>
    </div>
  );
};
