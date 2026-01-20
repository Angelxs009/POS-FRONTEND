import React, { useEffect, useState } from 'react';
import { Dialog } from '@headlessui/react';
import { X, Printer, Download, FileText } from 'lucide-react';
import { obtenerFacturaParaImprimir } from '../../services/api/facturaService';
import type { FacturaImprimirData } from '../../types/pos.types';
import { formatCurrency, formatDate } from '../../utils/formatUtils';
import { descargarFacturaPDF, imprimirFacturaPDF } from '../../utils/pdfGenerator';
import type { Factura } from '../../types/pos.types';
import toast from 'react-hot-toast';

interface FacturaPreviewProps {
  isOpen: boolean;
  onClose: () => void;
  idFactura: string;
}

export const FacturaPreview: React.FC<FacturaPreviewProps> = ({
  isOpen,
  onClose,
  idFactura,
}) => {
  const [factura, setFactura] = useState<FacturaImprimirData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && idFactura) {
      loadFactura();
    }
  }, [isOpen, idFactura]);

  const loadFactura = async () => {
    setLoading(true);
    try {
      const response = await obtenerFacturaParaImprimir(idFactura);
      
      if (response.status === 'success' && response.data) {
        setFactura(response.data);
      } else {
        toast.error('Error al cargar factura');
        onClose();
      }
    } catch (error: any) {
      toast.error(error.message || 'Error al cargar factura');
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDescargarPDF = () => {
    if (!factura) return;
    
    try {
      // Convertir FacturaImprimirData a formato Factura para el generador PDF
      const facturaParaPDF: Factura = {
        id_factura: factura.numero_factura,
        fecha_emision: factura.fecha_emision,
        subtotal: factura.subtotal,
        total: factura.total,
        estado: 'EMI',
        canal: 'POS',
        id_cliente: 0,
        id_metodo_pago: 0,
        cliente: {
          id_cliente: 0,
          nombre1: factura.cliente.nombre_completo.split(' ')[0] || '',
          apellido1: factura.cliente.nombre_completo.split(' ')[1] || '',
          ruc_cedula: factura.cliente.identificacion,
          telefono: factura.cliente.telefono,
          direccion: factura.cliente.direccion,
          origen: 'POS',
          estado: 'ACT',
        },
        detalles: factura.detalles.map(d => ({
          id_producto: d.codigo,
          descripcion: d.descripcion,
          codigo: d.codigo,
          marca: d.marca,
          cantidad: d.cantidad,
          precio_unitario: d.precio_unitario,
          subtotal: d.subtotal,
        })),
      };

      descargarFacturaPDF(facturaParaPDF, 'BARBOX - SISTEMA POS');
      toast.success('PDF descargado correctamente');
    } catch (error) {
      toast.error('Error al generar PDF');
      console.error('Error generando PDF:', error);
    }
  };

  const handleImprimirPDF = () => {
    if (!factura) return;
    
    try {
      const facturaParaPDF: Factura = {
        id_factura: factura.numero_factura,
        fecha_emision: factura.fecha_emision,
        subtotal: factura.subtotal,
        total: factura.total,
        estado: 'EMI',
        canal: 'POS',
        id_cliente: 0,
        id_metodo_pago: 0,
        cliente: {
          id_cliente: 0,
          nombre1: factura.cliente.nombre_completo.split(' ')[0] || '',
          apellido1: factura.cliente.nombre_completo.split(' ')[1] || '',
          ruc_cedula: factura.cliente.identificacion,
          telefono: factura.cliente.telefono,
          direccion: factura.cliente.direccion,
          origen: 'POS',
          estado: 'ACT',
        },
        detalles: factura.detalles.map(d => ({
          id_producto: d.codigo,
          descripcion: d.descripcion,
          codigo: d.codigo,
          marca: d.marca,
          cantidad: d.cantidad,
          precio_unitario: d.precio_unitario,
          subtotal: d.subtotal,
        })),
      };

      imprimirFacturaPDF(facturaParaPDF, 'BARBOX - SISTEMA POS');
      toast.success('Abriendo PDF para imprimir');
    } catch (error) {
      toast.error('Error al generar PDF');
      console.error('Error generando PDF:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/30 no-print" aria-hidden="true" />

      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center no-print">
            <Dialog.Title className="text-lg font-semibold text-gray-900">
              Factura {factura?.numero_factura}
            </Dialog.Title>
            <div className="flex gap-2">
              <button
                onClick={handleDescargarPDF}
                disabled={loading || !factura}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 flex items-center gap-2 font-bold shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                📥 Descargar PDF
              </button>
              <button
                onClick={handleImprimirPDF}
                disabled={loading || !factura}
                className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-lg hover:from-emerald-700 hover:to-emerald-800 flex items-center gap-2 font-bold shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
              >
                <FileText className="w-4 h-4" />
                🖨️ Imprimir PDF
              </button>
              <button
                onClick={handlePrint}
                className="px-4 py-2 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-lg hover:from-gray-700 hover:to-gray-800 flex items-center gap-2 font-bold shadow-lg hover:shadow-xl transition-all"
              >
                <Printer className="w-4 h-4" />
                Imprimir HTML
              </button>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              <p className="mt-2 text-gray-500">Cargando factura...</p>
            </div>
          ) : factura ? (
            <div className="p-8 print-area">
              {/* Header */}
              <div className="text-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">BarBox</h1>
                <p className="text-sm text-gray-600">Sistema de Ventas - Licores</p>
                <p className="text-sm text-gray-600">Quito, Ecuador</p>
              </div>

              {/* Factura Info */}
              <div className="mb-6 pb-4 border-b-2 border-gray-300">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-700">FACTURA</p>
                    <p className="text-lg font-bold text-primary-600">{factura.numero_factura}</p>
                    <p className="text-sm text-gray-600">
                      Fecha: {formatDate(factura.fecha_emision)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-700">CLIENTE</p>
                    <p className="font-medium">{factura.cliente.nombre_completo}</p>
                    <p className="text-sm text-gray-600">CI/RUC: {factura.cliente.identificacion}</p>
                    {factura.cliente.telefono && (
                      <p className="text-sm text-gray-600">Tel: {factura.cliente.telefono}</p>
                    )}
                    {factura.cliente.direccion && (
                      <p className="text-sm text-gray-600">{factura.cliente.direccion}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Productos */}
              <table className="w-full mb-6">
                <thead>
                  <tr className="border-b-2 border-gray-300">
                    <th className="text-left py-2 text-sm font-semibold">Código</th>
                    <th className="text-left py-2 text-sm font-semibold">Descripción</th>
                    <th className="text-center py-2 text-sm font-semibold">Cant.</th>
                    <th className="text-right py-2 text-sm font-semibold">P. Unit.</th>
                    <th className="text-right py-2 text-sm font-semibold">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {factura.detalles.map((detalle, index) => (
                    <tr key={index} className="border-b border-gray-200">
                      <td className="py-2 text-sm">{detalle.codigo}</td>
                      <td className="py-2 text-sm">
                        {detalle.descripcion}
                        {detalle.marca && (
                          <span className="text-gray-500 block text-xs">{detalle.marca}</span>
                        )}
                      </td>
                      <td className="py-2 text-sm text-center">{detalle.cantidad}</td>
                      <td className="py-2 text-sm text-right">
                        {formatCurrency(detalle.precio_unitario)}
                      </td>
                      <td className="py-2 text-sm text-right font-medium">
                        {formatCurrency(detalle.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totales */}
              <div className="flex justify-end">
                <div className="w-64 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal:</span>
                    <span className="font-medium">{formatCurrency(factura.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">IVA (15%):</span>
                    <span className="font-medium">{formatCurrency(factura.valor_iva)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold pt-2 border-t-2 border-gray-300">
                    <span>TOTAL:</span>
                    <span className="text-primary-600">{formatCurrency(factura.total)}</span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-8 pt-6 border-t border-gray-300 text-center text-sm text-gray-600">
                <p>Gracias por su compra</p>
                <p className="mt-2">Esta factura es válida como comprobante de venta</p>
              </div>
            </div>
          ) : null}

          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 no-print flex justify-end gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
            >
              Cerrar
            </button>
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
};
