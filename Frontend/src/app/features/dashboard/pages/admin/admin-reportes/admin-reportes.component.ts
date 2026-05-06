import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { ReportesService } from '../../../../../core/services/reportes.service';

@Component({
  selector: 'app-admin-reportes',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './admin-reportes.component.html',
  styleUrl: './admin-reportes.component.css'
})
export class AdminReportesComponent implements OnInit {

  // KPIs
  kpis = {
    activos: 0,
    inactivos: 0,
    totalProyectos: 0,
    totalIngresos: 0
  };

  // 1. Embudo de Ventas (Doughnut)
  public doughnutChartData: ChartData<'doughnut'> = {
    labels: [],
    datasets: [ { data: [] } ]
  };
  public doughnutChartType: ChartType = 'doughnut';
  public doughnutChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: { position: 'right' },
      tooltip: {
        callbacks: {
          label: (context) => {
            const label = context.label || '';
            const value = context.raw as number;
            const dataset = context.dataset.data as number[];
            const total = dataset.reduce((acc, curr) => acc + curr, 0);
            const percentage = ((value / total) * 100).toFixed(1) + '%';
            return `${label}: ${value} (${percentage})`;
          }
        }
      }
    }
  };

  // 2. Proyectos más Populares (Bar)
  public barChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [
      { data: [], label: 'Cantidad Cotizada', backgroundColor: '#3b82f6' }
    ]
  };
  public barChartType: ChartType = 'bar';
  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    scales: {
      y: { beginAtZero: true }
    }
  };

  // 3. Distribución Geográfica (Pie)
  public pieChartData: ChartData<'pie'> = {
    labels: [],
    datasets: [ { data: [] } ]
  };
  public pieChartType: ChartType = 'pie';
  public pieChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: { position: 'right' },
      tooltip: {
        callbacks: {
          label: (context) => {
            const label = context.label || '';
            const value = context.raw as number;
            const dataset = context.dataset.data as number[];
            const total = dataset.reduce((acc, curr) => acc + curr, 0);
            const percentage = ((value / total) * 100).toFixed(1) + '%';
            return `${label}: ${value} (${percentage})`;
          }
        }
      }
    }
  };

  constructor(private reportesService: ReportesService) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    // 1. Ventas por Estado
    this.reportesService.getVentasPorEstado().subscribe(res => {
      this.doughnutChartData = {
        labels: res.labels,
        datasets: [{ 
          data: res.data,
          backgroundColor: ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444'] 
        }]
      };
      
      const indexCerrado = res.labels.indexOf('Cerrado');
      const indexNegociacion = res.labels.indexOf('En negociación');
      
      let ingresos = 0;
      if (indexCerrado >= 0) ingresos += res.revenue[indexCerrado];
      if (indexNegociacion >= 0) ingresos += res.revenue[indexNegociacion];
      
      this.kpis.totalIngresos = ingresos;
    });

    // 2. Proyectos Populares
    this.reportesService.getProyectosPopulares().subscribe(res => {
      this.barChartData = {
        labels: res.labels,
        datasets: [
          { data: res.data, label: 'Cotizaciones', backgroundColor: '#3b82f6' }
        ]
      };
    });

    // 3. Distribución Geográfica
    this.reportesService.getDistribucionGeografica().subscribe(res => {
      this.pieChartData = {
        labels: res.labels,
        datasets: [{ 
          data: res.data,
          backgroundColor: ['#ec4899', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444']
        }]
      };
    });

    // 4. Engagement
    this.reportesService.getEngagementClientes().subscribe(res => {
      this.kpis.activos = res.activos;
      this.kpis.inactivos = res.inactivos;
      this.kpis.totalProyectos = res.totalProyectos;
    });
  }
}
