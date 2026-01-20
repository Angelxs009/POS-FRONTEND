import apiClient from './apiClient';
import type { 
  Cliente, 
  ClienteResponse, 
  CreateClienteRequest 
} from '../../types/pos.types';
import { 
  mockClientes, 
  generateClienteId 
} from '../mock/mockData';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// ==================== MOCK SERVICE ====================
const mockClienteService = {
  buscarPorCedula: async (cedula: string): Promise<ClienteResponse> => {
    await new Promise(resolve => setTimeout(resolve, 500));

    const cliente = mockClientes.find(c => c.ruc_cedula === cedula);
    
    if (!cliente) {
      return {
        status: 'error',
        message: 'Cliente no encontrado',
      };
    }

    return {
      status: 'success',
      data: cliente,
    };
  },

  crear: async (data: CreateClienteRequest): Promise<ClienteResponse> => {
    await new Promise(resolve => setTimeout(resolve, 600));

    // Validar si ya existe
    const existe = mockClientes.find(c => c.ruc_cedula === data.ruc_cedula);
    if (existe) {
      return {
        status: 'error',
        message: 'Ya existe un cliente con esta cédula/RUC',
      };
    }

    const nuevoCliente: Cliente = {
      id_cliente: generateClienteId(),
      nombre1: data.nombre1,
      nombre2: data.nombre2,
      apellido1: data.apellido1,
      apellido2: data.apellido2,
      ruc_cedula: data.ruc_cedula,
      telefono: data.telefono,
      direccion: data.direccion,
      id_ciudad: data.id_ciudad,
      origen: 'POS',
      estado: 'ACT',
    };

    mockClientes.push(nuevoCliente);

    return {
      status: 'success',
      message: 'Cliente creado exitosamente',
      data: nuevoCliente,
    };
  },

  getConsumidorFinal: async (): Promise<ClienteResponse> => {
    await new Promise(resolve => setTimeout(resolve, 300));

    const consumidorFinal = mockClientes.find(c => c.ruc_cedula === '9999999999999');
    
    if (!consumidorFinal) {
      return {
        status: 'error',
        message: 'Consumidor Final no configurado',
      };
    }

    return {
      status: 'success',
      data: consumidorFinal,
    };
  },
};

// ==================== REAL SERVICE ====================
const realClienteService = {
  buscarPorCedula: async (cedula: string): Promise<ClienteResponse> => {
    const response = await apiClient.get<ClienteResponse>(
      `/api/v1/clientes/buscar?cedula=${cedula}`
    );
    return response.data;
  },

  crear: async (data: CreateClienteRequest): Promise<ClienteResponse> => {
    const response = await apiClient.post<ClienteResponse>(
      '/api/v1/clientes',
      data
    );
    return response.data;
  },

  getConsumidorFinal: async (): Promise<ClienteResponse> => {
    const response = await apiClient.get<ClienteResponse>(
      '/api/v1/clientes/buscar?cedula=9999999999999'
    );
    return response.data;
  },
};

// ==================== PUBLIC API ====================
export const buscarPorCedula = (cedula: string): Promise<ClienteResponse> => {
  return USE_MOCK 
    ? mockClienteService.buscarPorCedula(cedula)
    : realClienteService.buscarPorCedula(cedula);
};

export const crearCliente = (data: CreateClienteRequest): Promise<ClienteResponse> => {
  return USE_MOCK
    ? mockClienteService.crear(data)
    : realClienteService.crear(data);
};

export const getConsumidorFinal = (): Promise<ClienteResponse> => {
  return USE_MOCK
    ? mockClienteService.getConsumidorFinal()
    : realClienteService.getConsumidorFinal();
};
