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
    <div className="space-y-2">
      <form onSubmit={handleSearch} className="flex gap-2 items-end">
        <div className="flex-1">
          <label className="block text-[10px] text-gray-600 mb-0.5">CI/RUC:</label>
          <input
            type="text"
            value={cedula}
            onChange={(e) => setCedula(e.target.value)}
            placeholder="Ingrese cédula o RUC..."
            className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            disabled={loading}
          />
        </div>
        <button
          type="button"
          onClick={handleConsumidorFinal}
          disabled={loading}
          className="px-3 py-1.5 bg-gray-200 text-gray-700 rounded text-xs hover:bg-gray-300"
          title="Consumidor Final"
        >
          (C) Cons.Final
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-3 py-1.5 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
        >
          (C) Buscar
        </button>
        <button
          type="button"
          onClick={onOpenCreateModal}
          disabled={loading}
          className="px-3 py-1.5 bg-green-600 text-white rounded text-xs hover:bg-green-700"
        >
          (C) Nuevo
        </button>
      </form>

      {cliente && (
        <button
          onClick={handleSelect}
          className="w-full p-2 bg-green-50 border border-green-300 rounded text-left hover:bg-green-100 text-xs"
        >
          <div className="font-semibold">
            {cliente.nombre1} {cliente.nombre2} {cliente.apellido1} {cliente.apellido2}
          </div>
          <div className="text-gray-600 text-[10px]">
            {formatCedula(cliente.ruc_cedula)} • {cliente.telefono || 'Sin teléfono'}
          </div>
        </button>
      )}
    </div>
  );
};
