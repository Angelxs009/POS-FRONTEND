import React, { useState } from 'react';
import { Search, UserPlus, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { buscarPorCedula, getConsumidorFinal } from '../../services/api/clienteService';
import type { Cliente } from '../../types/pos.types';
import { formatCedula, formatTelefono } from '../../utils/formatUtils';

interface ClienteSearchProps {
  onClienteSelected: (cliente: Cliente) => void;
  onOpenCreateModal: () => void;
}

export const ClienteSearch: React.FC<ClienteSearchProps> = ({
  onClienteSelected,
  onOpenCreateModal,
}) => {
  const [cedula, setCedula] = useState('');
  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!cedula.trim()) {
      toast.error('Ingrese una cédula o RUC');
      return;
    }

    setLoading(true);
    try {
      const response = await buscarPorCedula(cedula.trim());
      
      if (response.status === 'success' && response.data) {
        setCliente(response.data);
        toast.success('Cliente encontrado');
      } else {
        setCliente(null);
        toast.error('Cliente no encontrado');
      }
    } catch (error: any) {
      setCliente(null);
      toast.error(error.message || 'Error al buscar cliente');
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = () => {
    if (cliente) {
      onClienteSelected(cliente);
    }
  };

  const handleConsumidorFinal = async () => {
    setLoading(true);
    try {
      const response = await getConsumidorFinal();
      
      if (response.status === 'success' && response.data) {
        onClienteSelected(response.data);
        toast.success('Consumidor Final seleccionado');
      } else {
        toast.error('Consumidor Final no configurado');
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al cargar Consumidor Final');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <Users className="w-5 h-5" />
        Seleccionar Cliente
      </h2>

      <form onSubmit={handleSearch} className="space-y-4">
        <div className="flex gap-2">
          <div className="flex-1">
            <label htmlFor="cedula" className="block text-sm font-medium text-gray-700 mb-1">
              Cédula o RUC
            </label>
            <input
              id="cedula"
              type="text"
              value={cedula}
              onChange={(e) => setCedula(e.target.value)}
              placeholder="Ej: 1234567890"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="mt-auto px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-lg hover:from-emerald-700 hover:to-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-bold shadow-lg hover:shadow-xl transition-all border-2 border-emerald-500"
          >
            <Search className="w-5 h-5" />
            {loading ? '⏳ Buscando...' : '🔍 Buscar'}
          </button>
        </div>

        {cliente && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-md">
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="font-semibold text-gray-900">
                  {cliente.nombre1} {cliente.nombre2} {cliente.apellido1} {cliente.apellido2}
                </p>
                <p className="text-sm text-gray-600">
                  {formatCedula(cliente.ruc_cedula)}
                </p>
                {cliente.telefono && (
                  <p className="text-sm text-gray-600">
                    Tel: {formatTelefono(cliente.telefono)}
                  </p>
                )}
                {cliente.direccion && (
                  <p className="text-sm text-gray-600">
                    {cliente.direccion}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={handleSelect}
                className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 font-bold shadow-md hover:shadow-lg transition-all"
              >
                ✓ Seleccionar
              </button>
            </div>
          </div>
        )}
      </form>

      <div className="mt-4 pt-4 border-t border-gray-200 flex gap-3">
        <button
          type="button"
          onClick={onOpenCreateModal}
          disabled={loading}
          className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 flex items-center justify-center gap-2 font-semibold shadow-md hover:shadow-lg transition-all"
        >
          <UserPlus className="w-5 h-5" />
          Nuevo Cliente
        </button>
        <button
          type="button"
          onClick={handleConsumidorFinal}
          disabled={loading}
          className="flex-1 px-4 py-3 bg-gradient-to-r from-amber-600 to-amber-700 text-white rounded-lg hover:from-amber-700 hover:to-amber-800 disabled:opacity-50 flex items-center justify-center gap-2 font-semibold shadow-md hover:shadow-lg transition-all"
        >
          <Users className="w-5 h-5" />
          Consumidor Final
        </button>
      </div>

      <div className="mt-4 text-xs text-gray-500">
        <p>💡 Presiona <kbd className="px-1 py-0.5 bg-gray-100 rounded">F1</kbd> para enfoque rápido</p>
      </div>
    </div>
  );
};
