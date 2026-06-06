import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { ReportesService } from '../../../../../core/services/reportes.service';
import { PdfService } from '../../../../../core/services/pdf.service';

@Component({
  selector: 'app-admin-reportes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-reportes.component.html',
  styleUrl: './admin-reportes.component.css'
})
export class AdminReportesComponent implements OnInit {

  // KPIs
  kpis = {
    clientesSemana: 0,
    totalProyectos: 0,
    regionTop: 'Cargando...',
    promedioPrecio: 0,
    promedioArea: 0
  };







  constructor(
    private reportesService: ReportesService,
    private pdfService: PdfService
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  clientesSemanaList: any[] = [];

  // ... (otros métodos)

  cargarDatos(): void {






    // 4. Reportes desacoplados (API Composition)
    this.reportesService.getClientesSemana().subscribe({
      next: (res) => {
        console.log("Respuesta de clientesSemana:", res);
        this.clientesSemanaList = Array.isArray(res) ? res : [];
        this.kpis.clientesSemana = this.clientesSemanaList.length;
      },
      error: (err) => {
        console.error("Error cargando clientesSemana:", err);
        this.clientesSemanaList = [];
        this.kpis.clientesSemana = 0;
      }
    });

    this.reportesService.getProyectosStats().subscribe({
      next: (res) => {
        this.kpis.totalProyectos = res.totalProyectos;
        this.kpis.regionTop = res.regionTop || 'Sin datos';
        this.kpis.promedioArea = res.promedioArea || 0;
        this.kpis.promedioPrecio = res.promedioPrecio || 0;
      },
      error: () => {
        this.kpis.totalProyectos = 0;
        this.kpis.regionTop = 'Sin datos';
        this.kpis.promedioArea = 0;
        this.kpis.promedioPrecio = 0;
      }
    });
  }

  descargarPDF(): void {
    this.pdfService.exportDashboardToPDF({
      clientesSemana: this.kpis.clientesSemana,
      totalProyectos: this.kpis.totalProyectos,
      regionTop: this.kpis.regionTop,
      clientesSemanaList: this.clientesSemanaList,
      promedioArea: this.kpis.promedioArea,
      promedioPrecio: this.kpis.promedioPrecio
    });
  }
}
