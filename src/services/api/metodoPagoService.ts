import apiClient from './apiClient';
import type { MetodosPagoResponse } from '../../types/pos.types';
import { mockMetodosPago } from '../mock/mockData';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// ==================== MOCK SERVICE ====================
const mockMetodoPagoService = {
  obtener: async (): Promise<MetodosPagoResponse> => {
    await new Promise(resolve => setTimeout(resolve, 300));

    // Filtrar solo los disponibles para POS
    const metodosPOS = mockMetodosPago.filter(m => m.disponible_pos && m.estado === 'ACT');

    return {
      status: 'success',
      data: metodosPOS,
    };
  },
};

// ==================== REAL SERVICE ====================
const realMetodoPagoService = {
  obtener: async (): Promise<MetodosPagoResponse> => {
    const response = await apiClient.get<MetodosPagoResponse>(
      '/api/v1/metodos-pago'
    );
    
    // Filtrar solo los disponibles para POS
    if (response.data.data) {
      response.data.data = response.data.data.filter(
        m => m.disponible_pos && m.estado === 'ACT'
      );
    }
    
    return response.data;
  },
};

// ==================== PUBLIC API ====================
export const obtenerMetodosPago = (): Promise<MetodosPagoResponse> => {
  return USE_MOCK
    ? mockMetodoPagoService.obtener()
    : realMetodoPagoService.obtener();
};
