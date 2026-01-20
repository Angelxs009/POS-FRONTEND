import React, { useEffect, useState } from 'react';
import { Package, Check, X, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { obtenerPedidosPendientes, marcarComoRetirado } from '../../services/api/facturaService';
import type { PedidoPendiente } from '../../types/pos.types';
import { formatCurrency, formatDate } from '../../utils/formatUtils';
import { getUser } from '../../services/api/authService';

export const PedidosPendientes: React.FC = () => {
  const [pedidos, setPedidos] = useState<PedidoPendiente[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    loadPedidos();
    // Auto-refresh cada 2 minutos
    const interval = setInterval(loadPedidos, 120000);
    return () => clearInterval(interval);
  }, []);

  const loadPedidos = async () => {
    const user = getUser();
    if (!user?.id_sucursal) return;

    try {
      const response = await obtenerPedidosPendientes(user.id_sucursal);
      
      if (response.status === 'success' && response.data) {
        setPedidos(response.data);
      }
    } catch (error: any) {
      console.error('Error al cargar pedidos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarcarRetirado = async (idFactura: string) => {
    if (!confirm('¿Confirmar que el cliente retiró su pedido?')) return;

    setProcessingId(idFactura);
    try {
      const response = await marcarComoRetirado(idFactura);
      
      if (response.status === 'success') {
        toast.success('Pedido marcado como retirado');
        await loadPedidos();
      } else {
        toast.error(response.message || 'Error al marcar como retirado');
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al marcar como retirado');
    } finally {
      setProcessingId(null);
    }
  };

  const filteredPedidos = pedidos.filter(p =>
    p.cliente.nombre_completo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.cliente.ruc_cedula.includes(searchTerm) ||
    p.id_factura.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        <p className="mt-2 text-gray-500">Cargando pedidos...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Package className="w-5 h-5" />
            Pedidos Pendientes de Retiro
            {pedidos.length > 0 && (
              <span className="ml-2 px-2 py-1 bg-amber-100 text-amber-800 text-xs font-medium rounded-full">
                {pedidos.length}
              </span>
            )}
          </h2>
          <button
            onClick={loadPedidos}
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            Actualizar
          </button>
        </div>

        {pedidos.length > 0 && (
          <div className="mt-4">
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por cliente, cédula o # factura..."
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <Search className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" />
            </div>
          </div>
        )}
      </div>

      {filteredPedidos.length === 0 ? (
        <div className="p-8 text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">
            {searchTerm ? 'No se encontraron pedidos' : 'No hay pedidos pendientes'}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
          {filteredPedidos.map((pedido) => (
            <div key={pedido.id_factura} className="p-6 hover:bg-gray-50">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-semibold text-gray-900">{pedido.cliente.nombre_completo}</p>
                  <p className="text-sm text-gray-600">CI: {pedido.cliente.ruc_cedula}</p>
                  {pedido.cliente.telefono && (
                    <p className="text-sm text-gray-600">Tel: {pedido.cliente.telefono}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">#{pedido.id_factura}</p>
                  <p className="text-xs text-gray-500">{formatDate(pedido.fecha_emision)}</p>
                </div>
              </div>

              <div className="mb-3">
                <p className="text-sm font-medium text-gray-700 mb-1">Productos:</p>
                <ul className="text-sm text-gray-600 space-y-1">
                  {pedido.productos.map((prod, idx) => (
                    <li key={idx}>
                      • {prod.descripcion} ({prod.marca}) - Cant: {prod.cantidad}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                <div>
                  <p className="text-sm text-gray-600">Pago: {pedido.metodo_pago}</p>
                  <p className="text-lg font-bold text-primary-600">
                    {formatCurrency(pedido.total)}
                  </p>
                </div>
                <button
                  onClick={() => handleMarcarRetirado(pedido.id_factura)}
                  disabled={processingId === pedido.id_factura}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  {processingId === pedido.id_factura ? 'Procesando...' : 'Marcar Retirado'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
