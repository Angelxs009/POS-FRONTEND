// ==================== AUTH & USER ====================
export interface User {
  id_empleado: number;
  usuario: string;
  nombre: string;
  apellido: string;
  rol: 'CAJERO' | 'ADMIN';
  id_sucursal: number;
  token?: string;
}

export interface LoginRequest {
  usuario: string;
  password: string;
}

export interface LoginResponse {
  status: 'success' | 'error';
  message?: string;
  data?: {
    token: string;
    usuario: User;
  };
}

// ==================== CLIENTE ====================
export interface Cliente {
  id_cliente: number;
  nombre1: string;
  nombre2?: string;
  apellido1: string;
  apellido2?: string;
  ruc_cedula: string;
  telefono?: string;
  direccion?: string;
  id_ciudad?: string;
  origen: 'POS' | 'WEB';
  estado: 'ACT' | 'INA';
}

export interface CreateClienteRequest {
  nombre1: string;
  nombre2?: string;
  apellido1: string;
  apellido2?: string;
  ruc_cedula: string;
  telefono?: string;
  direccion?: string;
  id_ciudad?: string;
}

export interface ClienteResponse {
  status: 'success' | 'error';
  message?: string;
  data?: Cliente;
}

// ==================== PRODUCTO ====================
export interface Marca {
  id_marca: number;
  nombre: string;
}

export interface Producto {
  id_producto: string;
  descripcion: string;
  precio_venta: number;
  saldo_actual: number;
  estado: 'ACT' | 'INA';
  codigo_barras?: string;
  marca?: Marca;
  id_marca?: number;
}

export interface ProductoResponse {
  status: 'success' | 'error';
  message?: string;
  data?: Producto;
}

export interface ProductosResponse {
  status: 'success' | 'error';
  message?: string;
  data?: Producto[];
}

// ==================== CARRITO ====================
export interface CarritoDetalle {
  id_producto: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
  producto?: Producto;
}

export interface Carrito {
  id_carrito: string;
  id_cliente: number;
  estado: 'ACT' | 'PRO';
  subtotal: number;
  total: number;
  carrito_detalle: CarritoDetalle[];
}

export interface CreateCarritoRequest {
  clienteId: number;
}

export interface AddProductoCarritoRequest {
  id_producto: string;
  cantidad: number;
}

export interface UpdateCantidadRequest {
  cantidad: number;
}

export interface CarritoResponse {
  status: 'success' | 'error';
  message?: string;
  data?: Carrito;
}

// ==================== FACTURA ====================
export interface Factura {
  id_factura: string;
  fecha_emision: string;
  subtotal: number;
  total: number;
  estado: 'EMI' | 'ANU';
  canal: 'POS' | 'WEB';
  id_cliente: number;
  id_metodo_pago: number;
  cliente?: Cliente;
  metodo_pago?: MetodoPago;
  detalles?: FacturaDetalle[];
}

export interface FacturaDetalle {
  id_producto: string;
  descripcion: string;
  codigo?: string;
  marca?: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export interface CreateFacturaRequest {
  id_cliente: number;
  id_carrito: string;
  id_sucursal: number;
  id_metodo_pago: number;
}

export interface FacturaResponse {
  status: 'success' | 'error';
  message?: string;
  data?: Factura;
}

export interface FacturaImprimirData {
  numero_factura: string;
  fecha_emision: string;
  cliente: {
    identificacion: string;
    nombre_completo: string;
    direccion?: string;
    telefono?: string;
  };
  detalles: FacturaDetalle[];
  subtotal: number;
  valor_iva: number;
  total: number;
}

export interface FacturaImprimirResponse {
  status: 'success' | 'error';
  message?: string;
  data?: FacturaImprimirData;
}

// ==================== PEDIDOS PENDIENTES ====================
export interface PedidoPendiente {
  id_factura: string;
  fecha_emision: string;
  cliente: {
    nombre_completo: string;
    ruc_cedula: string;
    telefono?: string;
  };
  total: number;
  metodo_pago: string;
  cantidad_items: number;
  productos: {
    descripcion: string;
    marca?: string;
    cantidad: number;
  }[];
}

export interface PedidosPendientesResponse {
  status: 'success' | 'error';
  message?: string;
  data?: PedidoPendiente[];
  total_pendientes?: number;
}

// ==================== METODO PAGO ====================
export interface MetodoPago {
  id_metodo_pago: number;
  nombre: string;
  disponible_pos: boolean;
  disponible_web: boolean;
  estado: 'ACT' | 'INA';
}

export interface MetodosPagoResponse {
  status: 'success' | 'error';
  message?: string;
  data?: MetodoPago[];
}

// ==================== GENERIC API RESPONSE ====================
export interface ApiResponse<T = any> {
  status: 'success' | 'error';
  message?: string;
  data?: T;
}

// ==================== ERROR ====================
export interface ApiError {
  status: 'error';
  message: string;
  errors?: Record<string, string[]>;
}
