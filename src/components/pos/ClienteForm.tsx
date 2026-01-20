import React, { useState } from 'react';
import { Dialog } from '@headlessui/react';
import { X, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { crearCliente } from '../../services/api/clienteService';
import type { Cliente, CreateClienteRequest } from '../../types/pos.types';
import { validateIdentificacion } from '../../utils/formatUtils';

interface ClienteFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (cliente: Cliente) => void;
}

export const ClienteForm: React.FC<ClienteFormProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreateClienteRequest>({
    nombre1: '',
    nombre2: '',
    apellido1: '',
    apellido2: '',
    ruc_cedula: '',
    telefono: '',
    direccion: '',
    id_ciudad: '001',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validaciones
    if (!formData.nombre1.trim()) {
      toast.error('El primer nombre es requerido');
      return;
    }

    if (!formData.apellido1.trim()) {
      toast.error('El primer apellido es requerido');
      return;
    }

    if (!formData.ruc_cedula.trim()) {
      toast.error('La cédula/RUC es requerida');
      return;
    }

    if (!validateIdentificacion(formData.ruc_cedula)) {
      toast.error('Cédula/RUC inválido');
      return;
    }

    setLoading(true);
    try {
      const response = await crearCliente(formData);

      if (response.status === 'success' && response.data) {
        toast.success('Cliente creado exitosamente');
        onSuccess(response.data);
        onClose();
        // Reset form
        setFormData({
          nombre1: '',
          nombre2: '',
          apellido1: '',
          apellido2: '',
          ruc_cedula: '',
          telefono: '',
          direccion: '',
          id_ciudad: '001',
        });
      } else {
        toast.error(response.message || 'Error al crear cliente');
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al crear cliente');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />

      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
            <Dialog.Title className="text-lg font-semibold text-gray-900">
              Nuevo Cliente
            </Dialog.Title>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Primer Nombre <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="nombre1"
                  value={formData.nombre1}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Segundo Nombre
                </label>
                <input
                  type="text"
                  name="nombre2"
                  value={formData.nombre2}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Primer Apellido <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="apellido1"
                  value={formData.apellido1}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Segundo Apellido
                </label>
                <input
                  type="text"
                  name="apellido2"
                  value={formData.apellido2}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cédula / RUC <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="ruc_cedula"
                value={formData.ruc_cedula}
                onChange={handleChange}
                placeholder="10 o 13 dígitos"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Teléfono
              </label>
              <input
                type="tel"
                name="telefono"
                value={formData.telefono}
                onChange={handleChange}
                placeholder="0987654321"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Dirección
              </label>
              <textarea
                name="direccion"
                value={formData.direccion}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="flex-1 px-4 py-3 bg-gray-200 border-2 border-gray-400 text-gray-800 rounded-lg hover:bg-gray-300 disabled:opacity-50 font-bold transition-all"
              >
                ✕ Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-lg hover:from-emerald-700 hover:to-emerald-800 disabled:opacity-50 flex items-center justify-center gap-2 font-bold shadow-lg hover:shadow-xl transition-all border-2 border-emerald-500"
              >
                <Save className="w-5 h-5" />
                {loading ? 'Guardando...' : '💾 Guardar Cliente'}
              </button>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};
