import apiClient from './apiClient';
import type {
  CreateFacturaRequest,
  FacturaResponse,
  FacturaImprimirResponse,
  PedidosPendientesResponse,
  ApiResponse,
} from '../../types/pos.types';
import {
  mockCarritos,
  mockFacturas,
  mockPedidosPendientes,
  mockProductos,
  mockClientes,
  mockMetodosPago,
  generateFacturaId,
} from '../mock/mockData';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const IVA_RATE = parseFloat(import.meta.env.VITE_IVA_RATE || '0.15');

// ==================== MOCK SERVICE ====================
const mockFacturaService = {
  crear: async (data: CreateFacturaRequest): Promise<FacturaResponse> => {
    await new Promise(resolve => setTimeout(resolve, 800));

    const carrito = mockCarritos.get(data.id_carrito);
    if (!carrito) {
      return {
        status: 'error',
        message: 'Carrito no encontrado',
      };
    }

    if (carrito.carrito_detalle.length === 0) {
      return {
        status: 'error',
        message: 'El carrito está vacío',
      };
    }

    // Verificar stock y descontar
    for (const item of carrito.carrito_detalle) {
      const producto = mockProductos.find(p => p.id_producto === item.id_producto);
      if (!producto) {
        return {
          status: 'error',
          message: `Producto ${item.id_producto} no encontrado`,
        };
      }
      if (producto.saldo_actual < item.cantidad) {
        return {
          status: 'error',
          message: `Stock insuficiente para ${producto.descripcion}`,
        };
      }
      // Descontar stock
      producto.saldo_actual -= item.cantidad;
    }

    const factura = {
      id_factura: generateFacturaId(),
      fecha_emision: new Date().toISOString(),
      subtotal: carrito.subtotal,
      total: carrito.total,
      estado: 'EMI' as const,
      canal: 'POS' as const,
      id_cliente: data.id_cliente,
      id_metodo_pago: data.id_metodo_pago,
      cliente: mockClientes.find(c => c.id_cliente === data.id_cliente),
      metodo_pago: mockMetodosPago.find(m => m.id_metodo_pago === data.id_metodo_pago),
      detalles: carrito.carrito_detalle.map(item => ({
        id_producto: item.id_producto,
        descripcion: item.producto?.descripcion || '',
        codigo: item.id_producto,
        marca: item.producto?.marca?.nombre,
        cantidad: item.cantidad,
        precio_unitario: item.precio_unitario,
        subtotal: item.subtotal,
      })),
    };

    mockFacturas.set(factura.id_factura, factura);

    // Marcar carrito como procesado
    carrito.estado = 'PRO';

    return {
      status: 'success',
      message: 'Factura creada correctamente',
      data: factura,
    };
  },

  obtenerParaImprimir: async (id_factura: string): Promise<FacturaImprimirResponse> => {
    await new Promise(resolve => setTimeout(resolve, 400));

    const factura = mockFacturas.get(id_factura);
    if (!factura) {
      return {
        status: 'error',
        message: 'Factura no encontrada',
      };
    }

    const cliente = mockClientes.find(c => c.id_cliente === factura.id_cliente);

    return {
      status: 'success',
      data: {
        numero_factura: factura.id_factura,
        fecha_emision: factura.fecha_emision,
        cliente: {
          identificacion: cliente?.ruc_cedula || '',
          nombre_completo: `${cliente?.nombre1} ${cliente?.apellido1}`,
          direccion: cliente?.direccion,
          telefono: cliente?.telefono,
        },
        detalles: factura.detalles || [],
        subtotal: factura.subtotal,
        valor_iva: factura.subtotal * IVA_RATE,
        total: factura.total,
      },
    };
  },

  obtenerPedidosPendientes: async (
    id_sucursal: number
  ): Promise<PedidosPendientesResponse> => {
    await new Promise(resolve => setTimeout(resolve, 500));

    return {
      status: 'success',
      message: 'Pedidos pendientes de retiro',
      data: mockPedidosPendientes,
      total_pendientes: mockPedidosPendientes.length,
    };
  },

  marcarComoRetirado: async (id_factura: string): Promise<ApiResponse> => {
    await new Promise(resolve => setTimeout(resolve, 400));

    const index = mockPedidosPendientes.findIndex(p => p.id_factura === id_factura);
    if (index === -1) {
      return {
        status: 'error',
        message: 'Pedido no encontrado',
      };
    }

    // Eliminar de pendientes
    mockPedidosPendientes.splice(index, 1);

    return {
      status: 'success',
      message: 'Pedido marcado como retirado',
    };
  },
};

// ==================== REAL SERVICE ====================
const realFacturaService = {
  crear: async (data: CreateFacturaRequest): Promise<FacturaResponse> => {
    const response = await apiClient.post<FacturaResponse>(
      '/api/v1/facturas',
      data
    );
    return response.data;
  },

  obtenerParaImprimir: async (id_factura: string): Promise<FacturaImprimirResponse> => {
    const response = await apiClient.get<FacturaImprimirResponse>(
      `/api/v1/facturas/${id_factura}/imprimir`
    );
    return response.data;
  },

  obtenerPedidosPendientes: async (
    id_sucursal: number
  ): Promise<PedidosPendientesResponse> => {
    const response = await apiClient.get<PedidosPendientesResponse>(
      `/api/v1/facturas/pedidos-retiro?id_sucursal=${id_sucursal}`
    );
    return response.data;
  },

  marcarComoRetirado: async (id_factura: string): Promise<ApiResponse> => {
    const response = await apiClient.post<ApiResponse>(
      `/api/v1/facturas/${id_factura}/marcar-retirado`
    );
    return response.data;
  },
};

// ==================== PUBLIC API ====================
export const crearFactura = (data: CreateFacturaRequest): Promise<FacturaResponse> => {
  return USE_MOCK
    ? mockFacturaService.crear(data)
    : realFacturaService.crear(data);
};

export const obtenerFacturaParaImprimir = (
  id_factura: string
): Promise<FacturaImprimirResponse> => {
  return USE_MOCK
    ? mockFacturaService.obtenerParaImprimir(id_factura)
    : realFacturaService.obtenerParaImprimir(id_factura);
};

export const obtenerPedidosPendientes = (
  id_sucursal: number
): Promise<PedidosPendientesResponse> => {
  return USE_MOCK
    ? mockFacturaService.obtenerPedidosPendientes(id_sucursal)
    : realFacturaService.obtenerPedidosPendientes(id_sucursal);
};

export const marcarComoRetirado = (id_factura: string): Promise<ApiResponse> => {
  return USE_MOCK
    ? mockFacturaService.marcarComoRetirado(id_factura)
    : realFacturaService.marcarComoRetirado(id_factura);
};
