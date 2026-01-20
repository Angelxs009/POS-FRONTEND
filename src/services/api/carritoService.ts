import apiClient from './apiClient';
import type {
  Carrito,
  CarritoResponse,
  CreateCarritoRequest,
  AddProductoCarritoRequest,
  UpdateCantidadRequest,
} from '../../types/pos.types';
import {
  mockCarritos,
  generateCarritoId,
  mockProductos,
} from '../mock/mockData';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const IVA_RATE = parseFloat(import.meta.env.VITE_IVA_RATE || '0.15');

// ==================== MOCK SERVICE ====================
const mockCarritoService = {
  crear: async (data: CreateCarritoRequest): Promise<CarritoResponse> => {
    await new Promise(resolve => setTimeout(resolve, 400));

    const nuevoCarrito: Carrito = {
      id_carrito: generateCarritoId(),
      id_cliente: data.clienteId,
      estado: 'ACT',
      subtotal: 0,
      total: 0,
      carrito_detalle: [],
    };

    mockCarritos.set(nuevoCarrito.id_carrito, nuevoCarrito);

    return {
      status: 'success',
      message: 'Carrito creado',
      data: nuevoCarrito,
    };
  },

  agregarProducto: async (
    carritoId: string,
    productoId: string,
    cantidad: number
  ): Promise<CarritoResponse> => {
    await new Promise(resolve => setTimeout(resolve, 300));

    const carrito = mockCarritos.get(carritoId);
    if (!carrito) {
      return {
        status: 'error',
        message: 'Carrito no encontrado',
      };
    }

    const producto = mockProductos.find(p => p.id_producto === productoId);
    if (!producto) {
      return {
        status: 'error',
        message: 'Producto no encontrado',
      };
    }

    if (producto.saldo_actual < cantidad) {
      return {
        status: 'error',
        message: 'Stock insuficiente',
      };
    }

    // Verificar si ya existe en el carrito
    const detalleExistente = carrito.carrito_detalle.find(
      d => d.id_producto === productoId
    );

    if (detalleExistente) {
      // Actualizar cantidad
      detalleExistente.cantidad += cantidad;
      detalleExistente.subtotal = detalleExistente.cantidad * detalleExistente.precio_unitario;
    } else {
      // Agregar nuevo item
      carrito.carrito_detalle.push({
        id_producto: productoId,
        cantidad,
        precio_unitario: producto.precio_venta,
        subtotal: cantidad * producto.precio_venta,
        producto,
      });
    }

    // Recalcular totales
    carrito.subtotal = carrito.carrito_detalle.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );
    carrito.total = carrito.subtotal * (1 + IVA_RATE);

    return {
      status: 'success',
      message: 'Producto agregado al carrito',
      data: { ...carrito },
    };
  },

  modificarCantidad: async (
    carritoId: string,
    productoId: string,
    cantidad: number
  ): Promise<CarritoResponse> => {
    await new Promise(resolve => setTimeout(resolve, 300));

    const carrito = mockCarritos.get(carritoId);
    if (!carrito) {
      return {
        status: 'error',
        message: 'Carrito no encontrado',
      };
    }

    const detalle = carrito.carrito_detalle.find(
      d => d.id_producto === productoId
    );

    if (!detalle) {
      return {
        status: 'error',
        message: 'Producto no está en el carrito',
      };
    }

    const producto = mockProductos.find(p => p.id_producto === productoId);
    if (producto && producto.saldo_actual < cantidad) {
      return {
        status: 'error',
        message: 'Stock insuficiente',
      };
    }

    detalle.cantidad = cantidad;
    detalle.subtotal = cantidad * detalle.precio_unitario;

    // Recalcular totales
    carrito.subtotal = carrito.carrito_detalle.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );
    carrito.total = carrito.subtotal * (1 + IVA_RATE);

    return {
      status: 'success',
      message: 'Cantidad actualizada',
      data: { ...carrito },
    };
  },

  eliminarProducto: async (
    carritoId: string,
    productoId: string
  ): Promise<CarritoResponse> => {
    await new Promise(resolve => setTimeout(resolve, 300));

    const carrito = mockCarritos.get(carritoId);
    if (!carrito) {
      return {
        status: 'error',
        message: 'Carrito no encontrado',
      };
    }

    carrito.carrito_detalle = carrito.carrito_detalle.filter(
      d => d.id_producto !== productoId
    );

    // Recalcular totales
    carrito.subtotal = carrito.carrito_detalle.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );
    carrito.total = carrito.subtotal * (1 + IVA_RATE);

    return {
      status: 'success',
      message: 'Producto eliminado del carrito',
      data: { ...carrito },
    };
  },

  obtener: async (clienteId: number): Promise<CarritoResponse> => {
    await new Promise(resolve => setTimeout(resolve, 300));

    // Buscar carrito activo del cliente
    const carrito = Array.from(mockCarritos.values()).find(
      c => c.id_cliente === clienteId && c.estado === 'ACT'
    );

    if (!carrito) {
      return {
        status: 'error',
        message: 'No hay carrito activo',
      };
    }

    return {
      status: 'success',
      data: carrito,
    };
  },
};

// ==================== REAL SERVICE ====================
const realCarritoService = {
  crear: async (data: CreateCarritoRequest): Promise<CarritoResponse> => {
    const response = await apiClient.post<CarritoResponse>(
      '/api/v1/carrito',
      data
    );
    return response.data;
  },

  agregarProducto: async (
    carritoId: string,
    productoId: string,
    cantidad: number
  ): Promise<CarritoResponse> => {
    const response = await apiClient.post<CarritoResponse>(
      `/api/v1/carrito/${carritoId}/productos`,
      { id_producto: productoId, cantidad }
    );
    return response.data;
  },

  modificarCantidad: async (
    carritoId: string,
    productoId: string,
    cantidad: number
  ): Promise<CarritoResponse> => {
    const response = await apiClient.put<CarritoResponse>(
      `/api/v1/carrito/${carritoId}/productos/${productoId}`,
      { cantidad }
    );
    return response.data;
  },

  eliminarProducto: async (
    carritoId: string,
    productoId: string
  ): Promise<CarritoResponse> => {
    const response = await apiClient.delete<CarritoResponse>(
      `/api/v1/carrito/${carritoId}/productos/${productoId}`
    );
    return response.data;
  },

  obtener: async (clienteId: number): Promise<CarritoResponse> => {
    const response = await apiClient.get<CarritoResponse>(
      `/api/v1/carrito?clienteId=${clienteId}`
    );
    return response.data;
  },
};

// ==================== PUBLIC API ====================
export const crearCarrito = (data: CreateCarritoRequest): Promise<CarritoResponse> => {
  return USE_MOCK
    ? mockCarritoService.crear(data)
    : realCarritoService.crear(data);
};

export const agregarProducto = (
  carritoId: string,
  productoId: string,
  cantidad: number
): Promise<CarritoResponse> => {
  return USE_MOCK
    ? mockCarritoService.agregarProducto(carritoId, productoId, cantidad)
    : realCarritoService.agregarProducto(carritoId, productoId, cantidad);
};

export const modificarCantidad = (
  carritoId: string,
  productoId: string,
  cantidad: number
): Promise<CarritoResponse> => {
  return USE_MOCK
    ? mockCarritoService.modificarCantidad(carritoId, productoId, cantidad)
    : realCarritoService.modificarCantidad(carritoId, productoId, cantidad);
};

export const eliminarProducto = (
  carritoId: string,
  productoId: string
): Promise<CarritoResponse> => {
  return USE_MOCK
    ? mockCarritoService.eliminarProducto(carritoId, productoId)
    : realCarritoService.eliminarProducto(carritoId, productoId);
};

export const obtenerCarrito = (clienteId: number): Promise<CarritoResponse> => {
  return USE_MOCK
    ? mockCarritoService.obtener(clienteId)
    : realCarritoService.obtener(clienteId);
};
