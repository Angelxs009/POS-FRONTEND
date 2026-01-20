import apiClient from './apiClient';
import type { 
  Producto, 
  ProductoResponse,
  ProductosResponse 
} from '../../types/pos.types';
import { mockProductos } from '../mock/mockData';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// ==================== MOCK SERVICE ====================
const mockProductoService = {
  buscarPorCodigoBarras: async (codigo: string): Promise<ProductoResponse> => {
    await new Promise(resolve => setTimeout(resolve, 400));

    const producto = mockProductos.find(p => p.codigo_barras === codigo);
    
    if (!producto) {
      return {
        status: 'error',
        message: 'Producto no encontrado',
      };
    }

    return {
      status: 'success',
      data: producto,
    };
  },

  buscarPorId: async (id: string): Promise<ProductoResponse> => {
    await new Promise(resolve => setTimeout(resolve, 400));

    const producto = mockProductos.find(p => p.id_producto === id);
    
    if (!producto) {
      return {
        status: 'error',
        message: 'Producto no encontrado',
      };
    }

    return {
      status: 'success',
      data: producto,
    };
  },

  buscarPorDescripcion: async (descripcion: string): Promise<ProductosResponse> => {
    await new Promise(resolve => setTimeout(resolve, 500));

    const termino = descripcion.toLowerCase();
    const productos = mockProductos.filter(p => 
      p.descripcion.toLowerCase().includes(termino) ||
      p.marca?.nombre.toLowerCase().includes(termino)
    );

    if (productos.length === 0) {
      return {
        status: 'error',
        message: 'No se encontraron productos',
      };
    }

    return {
      status: 'success',
      data: productos,
    };
  },
};

// ==================== REAL SERVICE ====================
const realProductoService = {
  buscarPorCodigoBarras: async (codigo: string): Promise<ProductoResponse> => {
    const response = await apiClient.get<ProductoResponse>(
      `/api/v1/productos/buscar?codigo_barras=${codigo}`
    );
    return response.data;
  },

  buscarPorId: async (id: string): Promise<ProductoResponse> => {
    const response = await apiClient.get<ProductoResponse>(
      `/api/v1/productos/buscar?id=${id}`
    );
    return response.data;
  },

  buscarPorDescripcion: async (descripcion: string): Promise<ProductosResponse> => {
    const response = await apiClient.get<ProductosResponse>(
      `/api/v1/productos/buscar?descripcion=${descripcion}`
    );
    return response.data;
  },
};

// ==================== PUBLIC API ====================
export const buscarPorCodigoBarras = (codigo: string): Promise<ProductoResponse> => {
  return USE_MOCK
    ? mockProductoService.buscarPorCodigoBarras(codigo)
    : realProductoService.buscarPorCodigoBarras(codigo);
};

export const buscarPorId = (id: string): Promise<ProductoResponse> => {
  return USE_MOCK
    ? mockProductoService.buscarPorId(id)
    : realProductoService.buscarPorId(id);
};

export const buscarPorDescripcion = (descripcion: string): Promise<ProductosResponse> => {
  return USE_MOCK
    ? mockProductoService.buscarPorDescripcion(descripcion)
    : realProductoService.buscarPorDescripcion(descripcion);
};
