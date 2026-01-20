import React, { useEffect, useState } from 'react';
import { CreditCard, Banknote, Smartphone } from 'lucide-react';
import toast from 'react-hot-toast';
import { obtenerMetodosPago } from '../../services/api/metodoPagoService';
import type { MetodoPago } from '../../types/pos.types';

interface MetodoPagoSelectorProps {
  onMetodoSelected: (metodo: MetodoPago) => void;
  selectedId?: number;
}

const iconMap: Record<string, React.ReactNode> = {
  'Efectivo': <Banknote className="w-6 h-6" />,
  'Tarjeta de Débito': <CreditCard className="w-6 h-6" />,
  'Tarjeta de Crédito': <CreditCard className="w-6 h-6" />,
  'Transferencia': <Smartphone className="w-6 h-6" />,
};

export const MetodoPagoSelector: React.FC<MetodoPagoSelectorProps> = ({
  onMetodoSelected,
  selectedId,
}) => {
  const [metodos, setMetodos] = useState<MetodoPago[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMetodos();
  }, []);

  const loadMetodos = async () => {
    try {
      const response = await obtenerMetodosPago();
      
      if (response.status === 'success' && response.data) {
        setMetodos(response.data);
      } else {
        toast.error('Error al cargar métodos de pago');
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al cargar métodos de pago');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-24 bg-gray-200 rounded"></div>
            <div className="h-24 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">
        Método de Pago
      </h2>

      <div className="grid grid-cols-2 gap-4">
        {metodos.map((metodo) => (
          <button
            key={metodo.id_metodo_pago}
            onClick={() => onMetodoSelected(metodo)}
            className={`p-4 border-2 rounded-lg transition-all ${
              selectedId === metodo.id_metodo_pago
                ? 'border-primary-600 bg-primary-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex flex-col items-center gap-2">
              <div className={`${
                selectedId === metodo.id_metodo_pago
                  ? 'text-primary-600'
                  : 'text-gray-400'
              }`}>
                {iconMap[metodo.nombre] || <CreditCard className="w-6 h-6" />}
              </div>
              <span className={`text-sm font-medium ${
                selectedId === metodo.id_metodo_pago
                  ? 'text-primary-900'
                  : 'text-gray-700'
              }`}>
                {metodo.nombre}
              </span>
            </div>
          </button>
        ))}
      </div>

      {metodos.length === 0 && (
        <p className="text-center text-gray-500 py-8">
          No hay métodos de pago disponibles
        </p>
      )}
    </div>
  );
};
