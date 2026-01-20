import type { 
  User, 
  Cliente, 
  Producto, 
  MetodoPago, 
  PedidoPendiente 
} from '../../types/pos.types';

// ==================== USUARIOS ====================
export const mockUsers: User[] = [
  {
    id_empleado: 1,
    usuario: 'cajero01',
    nombre: 'María',
    apellido: 'González',
    rol: 'CAJERO',
    id_sucursal: 1,
  },
  {
    id_empleado: 2,
    usuario: 'cajero02',
    nombre: 'Juan',
    apellido: 'Pérez',
    rol: 'CAJERO',
    id_sucursal: 1,
  },
];

// Contraseñas: todas son "123456" para desarrollo
export const mockCredentials: Record<string, string> = {
  cajero01: '123456',
  cajero02: '123456',
};

// ==================== CLIENTES ====================
export const mockClientes: Cliente[] = [
  {
    id_cliente: 1,
    nombre1: 'Consumidor',
    apellido1: 'Final',
    ruc_cedula: '9999999999999',
    origen: 'POS',
    estado: 'ACT',
  },
  {
    id_cliente: 2,
    nombre1: 'Carlos',
    apellido1: 'Rodríguez',
    ruc_cedula: '1234567890',
    telefono: '0987654321',
    direccion: 'Av. 6 de Diciembre y Naciones Unidas',
    id_ciudad: '001',
    origen: 'POS',
    estado: 'ACT',
  },
  {
    id_cliente: 3,
    nombre1: 'Ana',
    apellido1: 'Martínez',
    ruc_cedula: '0987654321',
    telefono: '0991234567',
    direccion: 'Av. Amazonas 123',
    id_ciudad: '001',
    origen: 'WEB',
    estado: 'ACT',
  },
];

// ==================== PRODUCTOS ====================
export const mockProductos: Producto[] = [
  {
    id_producto: 'P000001',
    descripcion: 'Whisky Jack Daniels 750ml',
    precio_venta: 45.50,
    saldo_actual: 25,
    estado: 'ACT',
    codigo_barras: '5099873089224',
    id_marca: 1,
    marca: { id_marca: 1, nombre: 'Jack Daniels' },
  },
  {
    id_producto: 'P000002',
    descripcion: 'Ron Bacardi Carta Blanca 750ml',
    precio_venta: 18.90,
    saldo_actual: 40,
    estado: 'ACT',
    codigo_barras: '0080480001001',
    id_marca: 2,
    marca: { id_marca: 2, nombre: 'Bacardi' },
  },
  {
    id_producto: 'P000003',
    descripcion: 'Vodka Absolut Original 750ml',
    precio_venta: 22.50,
    saldo_actual: 30,
    estado: 'ACT',
    codigo_barras: '7312040017034',
    id_marca: 3,
    marca: { id_marca: 3, nombre: 'Absolut' },
  },
  {
    id_producto: 'P000004',
    descripcion: 'Cerveza Pilsener Lata 355ml',
    precio_venta: 1.25,
    saldo_actual: 200,
    estado: 'ACT',
    codigo_barras: '7862000001234',
    id_marca: 4,
    marca: { id_marca: 4, nombre: 'Pilsener' },
  },
  {
    id_producto: 'P000005',
    descripcion: 'Vino Casillero del Diablo Cabernet 750ml',
    precio_venta: 12.90,
    saldo_actual: 18,
    estado: 'ACT',
    codigo_barras: '7804320076010',
    id_marca: 5,
    marca: { id_marca: 5, nombre: 'Casillero del Diablo' },
  },
  {
    id_producto: 'P000006',
    descripcion: 'Tequila José Cuervo Especial 750ml',
    precio_venta: 19.90,
    saldo_actual: 15,
    estado: 'ACT',
    codigo_barras: '0080686826002',
    id_marca: 6,
    marca: { id_marca: 6, nombre: 'José Cuervo' },
  },
  {
    id_producto: 'P000007',
    descripcion: 'Gin Bombay Sapphire 750ml',
    precio_venta: 28.50,
    saldo_actual: 12,
    estado: 'ACT',
    codigo_barras: '0080432401118',
    id_marca: 7,
    marca: { id_marca: 7, nombre: 'Bombay Sapphire' },
  },
  {
    id_producto: 'P000008',
    descripcion: 'Cerveza Corona Extra Botella 355ml',
    precio_venta: 1.80,
    saldo_actual: 150,
    estado: 'ACT',
    codigo_barras: '7501001153007',
    id_marca: 8,
    marca: { id_marca: 8, nombre: 'Corona' },
  },
];

// ==================== MÉTODOS DE PAGO ====================
export const mockMetodosPago: MetodoPago[] = [
  {
    id_metodo_pago: 1,
    nombre: 'Efectivo',
    disponible_pos: true,
    disponible_web: false,
    estado: 'ACT',
  },
  {
    id_metodo_pago: 2,
    nombre: 'Tarjeta de Débito',
    disponible_pos: true,
    disponible_web: false,
    estado: 'ACT',
  },
  {
    id_metodo_pago: 3,
    nombre: 'Tarjeta de Crédito',
    disponible_pos: true,
    disponible_web: true,
    estado: 'ACT',
  },
  {
    id_metodo_pago: 4,
    nombre: 'Transferencia Bancaria',
    disponible_pos: false,
    disponible_web: true,
    estado: 'ACT',
  },
];

// ==================== PEDIDOS PENDIENTES ====================
export const mockPedidosPendientes: PedidoPendiente[] = [
  {
    id_factura: 'FAC000045',
    fecha_emision: '2026-01-20T10:30:00Z',
    cliente: {
      nombre_completo: 'María López García',
      ruc_cedula: '0987654321',
      telefono: '0991234567',
    },
    total: 125.50,
    metodo_pago: 'Transferencia Bancaria',
    cantidad_items: 3,
    productos: [
      {
        descripcion: 'Ron Bacardi Carta Blanca 750ml',
        marca: 'Bacardi',
        cantidad: 2,
      },
      {
        descripcion: 'Vodka Absolut Original 750ml',
        marca: 'Absolut',
        cantidad: 1,
      },
    ],
  },
  {
    id_factura: 'FAC000046',
    fecha_emision: '2026-01-20T11:15:00Z',
    cliente: {
      nombre_completo: 'Pedro Sánchez',
      ruc_cedula: '1726384950',
      telefono: '0987123456',
    },
    total: 68.40,
    metodo_pago: 'Tarjeta de Crédito',
    cantidad_items: 2,
    productos: [
      {
        descripcion: 'Whisky Jack Daniels 750ml',
        marca: 'Jack Daniels',
        cantidad: 1,
      },
      {
        descripcion: 'Cerveza Corona Extra Botella 355ml',
        marca: 'Corona',
        cantidad: 6,
      },
    ],
  },
];

// ==================== HELPERS ====================
let clienteIdCounter = mockClientes.length + 1;
let carritoIdCounter = 1;
let facturaIdCounter = 47;

export const generateClienteId = (): number => clienteIdCounter++;
export const generateCarritoId = (): string => `cart_${carritoIdCounter++}_${Date.now()}`;
export const generateFacturaId = (): string => `FAC${String(facturaIdCounter++).padStart(6, '0')}`;

// Mock storage
export const mockCarritos = new Map<string, any>();
export const mockFacturas = new Map<string, any>();
