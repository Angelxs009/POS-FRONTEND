import { jsPDF } from 'jspdf';
import type { Factura } from '../types/pos.types';

export const generarFacturaPDF = (factura: Factura, nombreEmpresa: string = 'SUPERMARKET POS') => {
  const doc = new jsPDF();
  
  // Configuración
  const pageWidth = doc.internal.pageSize.width;
  const margin = 20;
  let yPosition = 20;

  // ============ ENCABEZADO ============
  doc.setFillColor(5, 150, 105); // emerald-600
  doc.rect(0, 0, pageWidth, 35, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text(nombreEmpresa, pageWidth / 2, 15, { align: 'center' });
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('Sistema de Punto de Venta', pageWidth / 2, 25, { align: 'center' });
  
  yPosition = 45;

  // ============ INFORMACIÓN DE FACTURA ============
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('FACTURA', margin, yPosition);
  
  yPosition += 10;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`No: ${factura.id_factura}`, margin, yPosition);
  doc.text(`Fecha: ${new Date(factura.fecha_emision).toLocaleString('es-ES')}`, pageWidth - margin - 60, yPosition);
  
  yPosition += 7;
  doc.text(`Estado: ${factura.estado === 'EMI' ? 'EMITIDA' : 'ANULADA'}`, margin, yPosition);
  doc.text(`Canal: ${factura.canal}`, pageWidth - margin - 60, yPosition);

  // ============ DATOS DEL CLIENTE ============
  yPosition += 12;
  doc.setFillColor(229, 231, 235); // gray-200
  doc.rect(margin, yPosition, pageWidth - 2 * margin, 25, 'F');
  
  yPosition += 7;
  doc.setFont('helvetica', 'bold');
  doc.text('CLIENTE', margin + 5, yPosition);
  
  yPosition += 6;
  doc.setFont('helvetica', 'normal');
  const nombreCliente = factura.cliente 
    ? `${factura.cliente.nombre1} ${factura.cliente.nombre2 || ''} ${factura.cliente.apellido1} ${factura.cliente.apellido2 || ''}`.trim()
    : 'Consumidor Final';
  doc.text(`Nombre: ${nombreCliente}`, margin + 5, yPosition);
  
  yPosition += 6;
  const rucCedula = factura.cliente?.ruc_cedula || '9999999999999';
  doc.text(`RUC/Cédula: ${rucCedula}`, margin + 5, yPosition);
  if (factura.cliente?.telefono) {
    doc.text(`Teléfono: ${factura.cliente.telefono}`, pageWidth - margin - 60, yPosition);
  }

  // ============ TABLA DE PRODUCTOS ============
  yPosition += 15;
  doc.setFont('helvetica', 'bold');
  doc.setFillColor(5, 150, 105);
  doc.setTextColor(255, 255, 255);
  doc.rect(margin, yPosition, pageWidth - 2 * margin, 8, 'F');
  
  yPosition += 6;
  doc.text('Producto', margin + 2, yPosition);
  doc.text('Cant.', pageWidth - margin - 65, yPosition);
  doc.text('P. Unit.', pageWidth - margin - 45, yPosition);
  doc.text('Subtotal', pageWidth - margin - 25, yPosition, { align: 'right' });

  // Detalles de productos
  yPosition += 5;
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'normal');
  
  const detalles = factura.detalles || [];
  detalles.forEach((detalle, index) => {
    if (yPosition > 260) {
      doc.addPage();
      yPosition = 20;
    }

    if (index % 2 === 0) {
      doc.setFillColor(249, 250, 251); // gray-50
      doc.rect(margin, yPosition - 4, pageWidth - 2 * margin, 7, 'F');
    }

    const descripcion = detalle.descripcion.length > 45 
      ? detalle.descripcion.substring(0, 42) + '...' 
      : detalle.descripcion;
    
    doc.text(descripcion, margin + 2, yPosition);
    doc.text(detalle.cantidad.toString(), pageWidth - margin - 65, yPosition);
    doc.text(`$${detalle.precio_unitario.toFixed(2)}`, pageWidth - margin - 45, yPosition);
    doc.text(`$${detalle.subtotal.toFixed(2)}`, pageWidth - margin - 5, yPosition, { align: 'right' });
    
    yPosition += 7;
  });

  // ============ TOTALES ============
  yPosition += 5;
  doc.setDrawColor(200, 200, 200);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  
  yPosition += 8;
  doc.setFont('helvetica', 'normal');
  doc.text('Subtotal:', pageWidth - margin - 55, yPosition);
  doc.text(`$${factura.subtotal.toFixed(2)}`, pageWidth - margin - 5, yPosition, { align: 'right' });
  
  yPosition += 6;
  const iva = factura.total - factura.subtotal;
  doc.text('IVA (15%):', pageWidth - margin - 55, yPosition);
  doc.text(`$${iva.toFixed(2)}`, pageWidth - margin - 5, yPosition, { align: 'right' });
  
  yPosition += 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('TOTAL:', pageWidth - margin - 55, yPosition);
  doc.text(`$${factura.total.toFixed(2)}`, pageWidth - margin - 5, yPosition, { align: 'right' });

  // ============ MÉTODO DE PAGO ============
  yPosition += 10;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const metodoPago = factura.metodo_pago?.nombre || 'No especificado';
  doc.text(`Método de Pago: ${metodoPago}`, margin, yPosition);

  // ============ PIE DE PÁGINA ============
  yPosition = doc.internal.pageSize.height - 20;
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text('Gracias por su compra', pageWidth / 2, yPosition, { align: 'center' });
  doc.text(`Generado: ${new Date().toLocaleString('es-ES')}`, pageWidth / 2, yPosition + 4, { align: 'center' });

  return doc;
};

export const descargarFacturaPDF = (factura: Factura, nombreEmpresa?: string) => {
  const doc = generarFacturaPDF(factura, nombreEmpresa);
  const nombreArchivo = `Factura_${factura.id_factura}_${new Date().getTime()}.pdf`;
  doc.save(nombreArchivo);
};

export const imprimirFacturaPDF = (factura: Factura, nombreEmpresa?: string) => {
  const doc = generarFacturaPDF(factura, nombreEmpresa);
  doc.autoPrint();
  window.open(doc.output('bloburl'), '_blank');
};
