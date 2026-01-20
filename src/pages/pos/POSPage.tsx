import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Package, ShoppingCart, User, Box, CreditCard, Home } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { usePOS } from '../../context/POSContext';
import { getUser, logout } from '../../services/api/authService';
import { crearCarrito } from '../../services/api/carritoService';
import { crearFactura } from '../../services/api/facturaService';
import type { Cliente, Producto, MetodoPago } from '../../types/pos.types';

import { ClienteSearch } from '../../components/pos/ClienteSearch';
import { ClienteForm } from '../../components/pos/ClienteForm';
import { ProductoSearch } from '../../components/pos/ProductoSearch';
import { CarritoTable } from '../../components/pos/CarritoTable';
import { MetodoPagoSelector } from '../../components/pos/MetodoPagoSelector';
import { PedidosPendientes } from '../../components/pos/PedidosPendientes';
import { FacturaPreview } from '../../components/pos/FacturaPreview';
import { getFullName } from '../../utils/formatUtils';

type Tab = 'inicio' | 'venta' | 'pedidos';

export const POSPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentCliente, setCurrentCliente, currentCarrito, setCurrentCarrito, resetPOS } = usePOS();
  
  const [activeTab, setActiveTab] = useState<Tab>('inicio');
  const [showClienteForm, setShowClienteForm] = useState(false);
  const [selectedMetodoPago, setSelectedMetodoPago] = useState<MetodoPago | null>(null);
  const [showFacturaPreview, setShowFacturaPreview] = useState(false);
  const [lastFacturaId, setLastFacturaId] = useState<string>('');
  const [processing, setProcessing] = useState(false);
  const [ventaStep, setVentaStep] = useState<'cliente' | 'productos' | 'pago'>('cliente');

  const user = getUser();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  useEffect(() => {
    // Keyboard shortcuts
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'F1') {
        e.preventDefault();
        setActiveTab('inicio');
      } else if (e.key === 'F2') {
        e.preventDefault();
        setActiveTab('venta');
      } else if (e.key === 'F3') {
        e.preventDefault();
        setActiveTab('pedidos');
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  const handleClienteSelected = async (cliente: Cliente) => {
    setCurrentCliente(cliente);
    
    // Crear carrito para este cliente
    try {
      const response = await crearCarrito({ clienteId: cliente.id_cliente });
      
      if (response.status === 'success' && response.data) {
        setCurrentCarrito(response.data);
        setVentaStep('productos');
        toast.success('Cliente seleccionado. ¡Comienza a agregar productos!');
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al crear carrito');
    }
  };

  const handleProductoSelected = async (producto: Producto, cantidad: number) => {
    if (!currentCarrito) return;

    // El componente ProductoSearch ya maneja la adición al carrito
    // Solo necesitamos actualizar nuestro estado
    const { agregarProducto } = await import('../../services/api/carritoService');
    
    try {
      const response = await agregarProducto(currentCarrito.id_carrito, producto.id_producto, cantidad);
      
      if (response.status === 'success' && response.data) {
        setCurrentCarrito(response.data);
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al agregar producto');
    }
  };

  const handleFinalizarVenta = async () => {
    if (!currentCarrito || !currentCliente || !selectedMetodoPago || !user) {
      toast.error('Faltan datos para finalizar la venta');
      return;
    }

    if (currentCarrito.carrito_detalle.length === 0) {
      toast.error('El carrito está vacío');
      return;
    }

    setProcessing(true);
    try {
      const response = await crearFactura({
        id_cliente: currentCliente.id_cliente,
        id_carrito: currentCarrito.id_carrito,
        id_sucursal: user.id_sucursal,
        id_metodo_pago: selectedMetodoPago.id_metodo_pago,
      });

      if (response.status === 'success' && response.data) {
        toast.success('¡Venta finalizada exitosamente!');
        setLastFacturaId(response.data.id_factura);
        setShowFacturaPreview(true);
      } else {
        toast.error(response.message || 'Error al crear factura');
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al finalizar venta');
    } finally {
      setProcessing(false);
    }
  };

  const handleNuevaVenta = () => {
    resetPOS();
    setVentaStep('cliente');
    setSelectedMetodoPago(null);
    setShowFacturaPreview(false);
    setLastFacturaId('');
    setActiveTab('inicio');
    toast.success('Lista para nueva venta');
  };

  const iniciarNuevaVenta = () => {
    resetPOS();
    setVentaStep('cliente');
    setActiveTab('venta');
  };

  const handleLogout = () => {
    if (confirm('¿Cerrar sesión?')) {
      logout();
      navigate('/login');
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" />

      {/* Header */}
      <header className="bg-gradient-to-r from-primary-600 to-primary-700 shadow-lg">
        <div className="max-w-full px-6 py-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-lg">
                <ShoppingCart className="w-7 h-7 text-primary-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">BARBOX SUPERMERCADO</h1>
                <p className="text-xs text-primary-100">
                  Terminal #{user.id_empleado} • Cajero: {user.nombre} {user.apellido}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 flex items-center gap-2 font-bold shadow-lg hover:shadow-xl transition-all border-2 border-red-500"
            >
              <LogOut className="w-5 h-5" />
              🚪 Cerrar Sesión
            </button>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-full px-6">
            <div className="flex gap-1">
              <button
                onClick={() => setActiveTab('inicio')}
                className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors ${
                  activeTab === 'inicio'
                    ? 'border-primary-600 text-primary-600 bg-primary-50'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Home className="w-4 h-4" />
                Inicio
              </button>
              <button
                onClick={() => setActiveTab('venta')}
                className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors ${
                  activeTab === 'venta'
                    ? 'border-primary-600 text-primary-600 bg-primary-50'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <ShoppingCart className="w-4 h-4" />
                Nueva Venta
              </button>
              <button
                onClick={() => setActiveTab('pedidos')}
                className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors ${
                  activeTab === 'pedidos'
                    ? 'border-primary-600 text-primary-600 bg-primary-50'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Package className="w-4 h-4" />
                Pedidos Web
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-full px-6 py-4">
        {/* Tab Content */}
        {activeTab === 'inicio' && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-xl shadow-sm p-8 text-center">
              <div className="mb-6">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-primary-100 rounded-full mb-4">
                  <ShoppingCart className="w-10 h-10 text-primary-600" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Bienvenido al Sistema POS</h2>
                <p className="text-gray-600">Selecciona una opción para comenzar</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                <button
                  onClick={iniciarNuevaVenta}
                  className="group relative p-8 bg-gradient-to-br from-emerald-500 via-emerald-600 to-emerald-700 text-white rounded-2xl hover:from-emerald-600 hover:to-emerald-800 transition-all shadow-xl hover:shadow-2xl transform hover:-translate-y-2 border-2 border-emerald-400"
                >
                  <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity"></div>
                  <ShoppingCart className="w-16 h-16 mx-auto mb-4 drop-shadow-lg" />
                  <h3 className="text-2xl font-black mb-3">Nueva Venta</h3>
                  <p className="text-sm text-emerald-50 font-medium">Iniciar proceso de venta</p>
                  <div className="mt-4 px-3 py-1 bg-emerald-800/50 rounded-full inline-block text-xs font-semibold">Atajo: F2</div>
                </button>

                <button
                  onClick={() => setActiveTab('pedidos')}
                  className="group relative p-8 bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 text-white rounded-2xl hover:from-blue-600 hover:to-blue-800 transition-all shadow-xl hover:shadow-2xl transform hover:-translate-y-2 border-2 border-blue-400"
                >
                  <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity"></div>
                  <Package className="w-16 h-16 mx-auto mb-4 drop-shadow-lg" />
                  <h3 className="text-2xl font-black mb-3">Pedidos Web</h3>
                  <p className="text-sm text-blue-50 font-medium">Gestionar pedidos online</p>
                  <div className="mt-4 px-3 py-1 bg-blue-800/50 rounded-full inline-block text-xs font-semibold">Atajo: F3</div>
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-gray-200">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold text-primary-600">0</p>
                    <p className="text-sm text-gray-600">Ventas Hoy</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-primary-600">$0.00</p>
                    <p className="text-sm text-gray-600">Total Hoy</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-primary-600">{new Date().toLocaleDateString('es-EC')}</p>
                    <p className="text-sm text-gray-600">Fecha</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'pedidos' && (
          <div>
            <PedidosPendientes />
          </div>
        )}

        {activeTab === 'venta' && (
          <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
            {/* Columna izquierda - 2/5 */}
            <div className="xl:col-span-2 space-y-4">
              {/* Mini steps indicator */}
              <div className="bg-white rounded-lg shadow-sm p-3">
                <div className="flex items-center gap-2 text-sm">
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-md ${
                    ventaStep === 'cliente' ? 'bg-primary-100 text-primary-700 font-medium' : 'text-gray-500'
                  }`}>
                    <User className="w-4 h-4" />
                    <span>1. Cliente</span>
                  </div>
                  <div className="h-px flex-1 bg-gray-200"></div>
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-md ${
                    ventaStep === 'productos' ? 'bg-primary-100 text-primary-700 font-medium' : 'text-gray-500'
                  }`}>
                    <Box className="w-4 h-4" />
                    <span>2. Productos</span>
                  </div>
                  <div className="h-px flex-1 bg-gray-200"></div>
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-md ${
                    ventaStep === 'pago' ? 'bg-primary-100 text-primary-700 font-medium' : 'text-gray-500'
                  }`}>
                    <CreditCard className="w-4 h-4" />
                    <span>3. Pago</span>
                  </div>
                </div>
              </div>

              {ventaStep === 'cliente' && (
                <ClienteSearch
                  onClienteSelected={handleClienteSelected}
                  onOpenCreateModal={() => setShowClienteForm(true)}
                />
              )}

              {ventaStep === 'productos' && currentCliente && (
                <>
                  <div className="bg-gradient-to-r from-primary-50 to-accent-50 rounded-lg shadow-sm p-4 border-l-4 border-primary-500">
                    <p className="text-xs text-gray-600 mb-1">Cliente seleccionado:</p>
                    <p className="font-bold text-gray-900 text-lg">
                      {getFullName(currentCliente.nombre1, currentCliente.nombre2, currentCliente.apellido1, currentCliente.apellido2)}
                    </p>
                    <p className="text-sm text-gray-600">CI/RUC: {currentCliente.ruc_cedula}</p>
                  </div>
                  <ProductoSearch onProductoSelected={handleProductoSelected} />
                </>
              )}

              {ventaStep === 'pago' && (
                <MetodoPagoSelector
                  onMetodoSelected={setSelectedMetodoPago}
                  selectedId={selectedMetodoPago?.id_metodo_pago}
                />
              )}
            </div>

            {/* Columna derecha - Carrito - 3/5 (más grande) */}
            <div className="xl:col-span-3 space-y-4">
              {currentCarrito && (
                <>
                  <CarritoTable
                    carrito={currentCarrito}
                    onUpdate={setCurrentCarrito}
                  />

                  {currentCarrito.carrito_detalle.length > 0 && (
                    <div className="space-y-2">
                      {ventaStep === 'productos' && (
                        <button
                          onClick={() => setVentaStep('pago')}
                          className="w-full px-6 py-4 bg-gradient-to-r from-emerald-600 via-emerald-700 to-emerald-800 text-white rounded-lg hover:from-emerald-700 hover:to-emerald-900 font-black text-lg shadow-xl hover:shadow-2xl transition-all transform hover:scale-105 border-2 border-emerald-500"
                        >
                          💳 CONTINUAR A PAGO →
                        </button>
                      )}

                      {ventaStep === 'pago' && selectedMetodoPago && (
                        <button
                          onClick={handleFinalizarVenta}
                          disabled={processing}
                          className="w-full px-6 py-4 bg-gradient-to-r from-green-600 via-green-700 to-green-800 text-white rounded-lg hover:from-green-700 hover:to-green-900 font-black text-lg shadow-xl hover:shadow-2xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:transform-none border-2 border-green-500"
                        >
                          {processing ? '⏳ Procesando...' : '✅ FINALIZAR VENTA'}
                        </button>
                      )}

                      <button
                        onClick={handleNuevaVenta}
                        className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium transition-colors"
                      >
                        ✕ Cancelar Venta
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      <ClienteForm
        isOpen={showClienteForm}
        onClose={() => setShowClienteForm(false)}
        onSuccess={handleClienteSelected}
      />

      <FacturaPreview
        isOpen={showFacturaPreview}
        onClose={handleNuevaVenta}
        idFactura={lastFacturaId}
      />
    </div>
  );
};
