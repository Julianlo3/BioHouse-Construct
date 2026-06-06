import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Injectable({
  providedIn: 'root'
})
export class PdfService {

  constructor() { }

  /**
   * Carga una imagen desde una URL y la convierte a Base64.
   */
  private getBase64ImageFromUrl(imageUrl: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const dataURL = canvas.toDataURL('image/png');
          resolve(dataURL);
        } else {
          reject('No se pudo obtener el contexto 2d del canvas');
        }
      };
      img.onerror = error => reject(error);
      img.src = imageUrl;
    });
  }

  /**
   * Genera y descarga un PDF con la cotización o el proyecto.
   * La estructura está pensada para ser compatible con futuros datos provenientes de un monolito backend.
   * 
   * @param data Objeto con la información del cliente/proyecto.
   * @param type Tipo de documento: 'Cotizacion' (Admin) o 'Proyecto' (Cliente)
   */
  async exportToPDF(data: any, type: 'Cotizacion' | 'Proyecto'): Promise<void> {
    const doc = new jsPDF();
    const isCotizacion = type === 'Cotizacion';

    // Colores de la marca (Verde Biohouse: #10b981 -> rgb: 16, 185, 129)
    const brandColor: [number, number, number] = [16, 185, 129];
    const darkText: [number, number, number] = [31, 41, 55];

    let startY = 20;

    // Intentar cargar el logo de la empresa
    try {
      const logoBase64 = await this.getBase64ImageFromUrl('assets/LogoBiohouse.png');
      // doc.addImage(imageData, format, x, y, width, height)
      // Ajustamos el tamaño a unos 40x12 mm (depende de la proporción original del logo)
      doc.addImage(logoBase64, 'PNG', 14, 15, 45, 14);
      
      // Subtítulo al lado o debajo del logo
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(100, 100, 100);
      doc.text('Construcción Ecológica y Sostenible', 65, 25);
      
      startY = 40;
    } catch (error) {
      // Fallback si no se carga el logo: poner texto "BioHouse"
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(brandColor[0], brandColor[1], brandColor[2]);
      doc.text('BioHouse', 14, 20);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(12);
      doc.setTextColor(100, 100, 100);
      doc.text('Construcción Ecológica y Sostenible', 14, 28);
      
      startY = 35;
    }

    // Línea divisoria superior
    doc.setDrawColor(brandColor[0], brandColor[1], brandColor[2]);
    doc.setLineWidth(0.5);
    doc.line(14, startY, 196, startY);

    startY += 10;

    // Título del documento
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(darkText[0], darkText[1], darkText[2]);
    const docTitle = isCotizacion ? `Cotización #${data.id || ''}` : `Proyecto: ${data.name || ''}`;
    doc.text(docTitle, 14, startY);

    startY += 15; // Espacio para la tabla

    // Tabla de Detalles con TODA la información
    const tableHeaders = [['Característica', 'Detalle']];

    const tableBody = isCotizacion
      ? [
          ['Cliente', data.cliente || 'N/A'],
          ['Correo Electrónico', data.correo || 'N/A'],
          ['Fecha de Cotización', data.fecha || 'N/A'],
          ['Estado', data.estado || 'N/A'],
          ['Nombre del Proyecto', data.proyecto || 'N/A'],
          ['Materiales Estimados', `${data.totalMateriales || 0} Bloques`]
        ]
      : [
          ['Nombre del Proyecto', data.name || 'N/A'],
          ['Fecha Estimada', data.date || 'N/A'],
          ['Estado Actual', data.status || 'N/A'],
          ['Área Construida', `${(data.area || 0).toFixed(2)} Metros cuadrados (m²)`],
          ['Número de pisos', `${data.floors || 0} piso(s)`]
        ];

    autoTable(doc, {
      startY: startY,
      head: tableHeaders,
      body: tableBody,
      theme: 'grid',
      headStyles: { fillColor: brandColor, textColor: [255, 255, 255] },
      styles: { fontSize: 10, cellPadding: 4 },
    });

    // Total Costo
    const finalY = (doc as any).lastAutoTable.finalY + 15;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    
    const costValue = isCotizacion ? data.costoTotal : data.price;
    const formattedCost = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP' }).format(costValue || 0);
    
    doc.text(`Costo Total Estimado: ${formattedCost}`, 14, finalY);

    // Footer / Disclaimer
    const pageHeight = doc.internal.pageSize.height || doc.internal.pageSize.getHeight();
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(darkText[0], darkText[1], darkText[2]);
    doc.text('Nota Importante:', 14, pageHeight - 25);
    
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    const disclaimerText = 'El precio reflejado en este documento es una cotización estimada basada en los datos proporcionados. Ten en cuenta que los costos finales pueden variar o aumentar dependiendo de factores como fluctuaciones en precios de materiales, ajustes en el diseño o requerimientos adicionales durante la construcción.';
    
    const splitDisclaimer = doc.splitTextToSize(disclaimerText, 180);
    doc.text(splitDisclaimer, 14, pageHeight - 20);
    
    doc.setDrawColor(200, 200, 200);
    doc.line(14, pageHeight - 8, 196, pageHeight - 8);

    // Guardar el PDF
    const filename = isCotizacion 
      ? `Cotizacion_${data.id}_${(data.cliente || 'Biohouse').replace(/\s+/g, '_')}.pdf`
      : `Proyecto_${(data.name || 'Biohouse').replace(/\s+/g, '_')}.pdf`;
      
    doc.save(filename);
  }

  async exportDashboardToPDF(dashboardData: {clientesSemana: number, totalProyectos: number, regionTop: string, clientesSemanaList?: any[], promedioArea?: number, promedioPrecio?: number}): Promise<void> {
    const doc = new jsPDF();
    const brandColor: [number, number, number] = [16, 185, 129];
    const darkText: [number, number, number] = [31, 41, 55];
    let startY = 20;

    try {
      const logoBase64 = await this.getBase64ImageFromUrl('assets/LogoBiohouse.png');
      doc.addImage(logoBase64, 'PNG', 14, 15, 45, 14);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(100, 100, 100);
      doc.text('Construcción Ecológica y Sostenible', 65, 25);
      startY = 40;
    } catch (error) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(brandColor[0], brandColor[1], brandColor[2]);
      doc.text('BioHouse', 14, 20);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(12);
      doc.setTextColor(100, 100, 100);
      doc.text('Construcción Ecológica y Sostenible', 14, 28);
      startY = 35;
    }

    doc.setDrawColor(brandColor[0], brandColor[1], brandColor[2]);
    doc.setLineWidth(0.5);
    doc.line(14, startY, 196, startY);
    startY += 10;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(darkText[0], darkText[1], darkText[2]);
    doc.text('Reporte General de Rendimiento', 14, startY);
    startY += 15;

    const tableHeaders = [['Métrica (Desempeño)', 'Valor Actual']];
    const tableBody = [
      ['Clientes registrados (Última Semana)', `${dashboardData.clientesSemana ?? 0}`],
      ['Total Proyectos Creados', `${dashboardData.totalProyectos ?? 0}`],
      ['Región con más proyectos', dashboardData.regionTop || 'Sin datos'],
      ['Área Promedio por Proyecto', `${(dashboardData.promedioArea ?? 0).toFixed(2)} m²`],
      ['Precio Promedio Estimado', new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP' }).format(dashboardData.promedioPrecio ?? 0)]
    ];

    autoTable(doc, {
      startY: startY,
      head: tableHeaders,
      body: tableBody,
      theme: 'grid',
      headStyles: { fillColor: brandColor, textColor: [255, 255, 255] },
      styles: { fontSize: 11, cellPadding: 5 }
    });

    startY = (doc as any).lastAutoTable.finalY + 15;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(darkText[0], darkText[1], darkText[2]);
    doc.text('Clientes Registrados (Última Semana)', 14, startY);
    
    startY += 10;

    if (dashboardData.clientesSemanaList && dashboardData.clientesSemanaList.length > 0) {
      const clientHeaders = [['Nombre Completo', 'Correo', 'Teléfono', 'Fecha Registro']];
      const clientBody = dashboardData.clientesSemanaList.map(c => {
        const nombreCompleto = `${c.nombre || ''} ${c.apellido || ''}`.trim() || 'N/A';
        const fecha = c.fechaRegistro ? new Date(c.fechaRegistro).toLocaleDateString() : 'N/A';
        return [
          nombreCompleto,
          c.email || 'N/A',
          c.telefono || 'N/A',
          fecha
        ];
      });

      autoTable(doc, {
        startY: startY,
        head: clientHeaders,
        body: clientBody,
        theme: 'grid',
        headStyles: { fillColor: brandColor, textColor: [255, 255, 255] },
        styles: { fontSize: 10, cellPadding: 4 }
      });
    } else {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(11);
      doc.setTextColor(100, 100, 100);
      doc.text('No hay clientes registrados esta semana.', 14, startY + 5);
    }

    const pageHeight = doc.internal.pageSize.height || doc.internal.pageSize.getHeight();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(darkText[0], darkText[1], darkText[2]);
    doc.text('Generado automáticamente por BioHouse Admin Analytics', 14, pageHeight - 25);

    const now = new Date();
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text(`Fecha de exportación: ${now.toLocaleDateString()} a las ${now.toLocaleTimeString()}`, 14, pageHeight - 20);

    doc.save('Reporte_General_BioHouse.pdf');
  }
}
