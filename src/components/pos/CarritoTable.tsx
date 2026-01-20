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
      <div className="space-y-2">
        <div className="border border-gray-300 rounded overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-300">
                <th className="text-left p-1.5 font-semibold">Producto</th>
                <th className="text-center p-1.5 font-semibold">Cant</th>
                <th className="text-right p-1.5 font-semibold">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={3} className="p-4 text-center text-gray-500 italic text-xs">
                  ( Carrito vacío )
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="border border-gray-300 rounded p-2 space-y-1 text-xs">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>$0.00</span>
          </div>
          <div className="flex justify-between">
            <span>IVA (15%):</span>
            <span>$0.00</span>
          </div>
          <div className="flex justify-between font-bold border-t border-gray-300 pt-1">
            <span>TOTAL:</span>
            <span>$0.00</span>
          </div>
        </div>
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
    <div className="space-y-2">
      <div className="border border-gray-300 rounded overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-gray-100 border-b border-gray-300">
              <th className="text-left p-1.5 font-semibold">Producto</th>
              <th className="text-center p-1.5 font-semibold">Cant</th>
              <th className="text-right p-1.5 font-semibold">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {carrito.carrito_detalle.map((item) => (
              <tr key={item.id_producto} className="border-b border-gray-200 hover:bg-gray-50">
                <td className="p-1.5">
                  {item.producto?.descripcion || item.id_producto}
                  {item.producto?.marca?.nombre && (
                    <span className="text-[10px] text-gray-500 block">{item.producto.marca.nombre}</span>
                  )}
                </td>
                <td className="p-1.5 text-center">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      onClick={() => handleUpdateCantidad(item.id_producto, item.cantidad - 1)}
                      disabled={updating === item.id_producto || item.cantidad <= 1}
                      className="w-5 h-5 text-gray-600 hover:bg-gray-200 rounded disabled:opacity-30"
                    >
                      −
                    </button>
                    <span className="w-8 text-center">{item.cantidad}</span>
                    <button
                      onClick={() => handleUpdateCantidad(item.id_producto, item.cantidad + 1)}
                      disabled={updating === item.id_producto}
                      className="w-5 h-5 text-gray-600 hover:bg-gray-200 rounded"
                    >
                      +
                    </button>
                  </div>
                </td>
                <td className="p-1.5 text-right font-semibold">
                  {formatCurrency(item.subtotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border border-gray-300 rounded p-2 space-y-1 text-xs">
        <div className="flex justify-between">
          <span>Subtotal:</span>
          <span className="font-medium">{formatCurrency(carrito.subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>IVA ({(IVA_RATE * 100).toFixed(0)}%):</span>
          <span className="font-medium">{formatCurrency(valorIVA)}</span>
        </div>
        <div className="flex justify-between font-bold border-t border-gray-300 pt-1 text-sm">
          <span>TOTAL:</span>
          <span>{formatCurrency(carrito.total)}</span>
        </div>
      </div>
    </div>
  );
};
