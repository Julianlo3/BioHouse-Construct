import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Usuario } from '../../../../../core/models/usuario.model';
import { AdminService } from '../../../../../core/services/admin.service';
import { ReportesService } from '../../../../../core/services/reportes.service';
import { Router } from '@angular/router';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  imports: [CommonModule, DatePipe , RouterModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {

  today = new Date();
  recentClients: Usuario[] = [];

  stats = [
    { icon: '👥', label: 'Clientes registrados', value: 0,       sub: 'Exitosamente',               color: 'stat-green'  },
    { icon: '📁', label: 'Proyectos activos',     value: 0,      sub: 'En plataforma',  color: 'stat-blue'   },
    { icon: '📄', label: 'Cotizaciones generadas',value: 0,      sub: 'Registradas', color: 'stat-yellow' },
    { icon: '💲', label: 'Valor total cotizado',  value: '$0', sub: 'COP estimado',   color: 'stat-purple' }
  ];

  recentQuotations: any[] = [];
  isLoadingCotizaciones = true;

  constructor(
    private adminService: AdminService,
    private reportesService: ReportesService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.adminService.getClientes().subscribe({
    next: (clientes) => {
      this.stats[0].value = clientes.length;

      this.recentClients = [...clientes]
        .sort((a, b) =>
          new Date(b.fechaRegistro).getTime() -
          new Date(a.fechaRegistro).getTime()
        )
        .slice(0, 5);
    },
    error: (err) => console.error('❌ Error cargando clientes:', err)
  });

  // Cargar proyectos totales
  this.reportesService.getProyectosStats().subscribe({
    next: (res) => {
      this.stats[1].value = res.totalProyectos;
    },
    error: (err) => console.error('Error cargando proyectos:', err)
  });

  // Cargar cotizaciones reales
  import('rxjs').then(({ forkJoin }) => {
    forkJoin({
      cotizaciones: this.adminService.getAllCotizaciones(),
      clientes: this.adminService.getClientes(),
      proyectos: this.adminService.getAllProyectos()
    }).subscribe({
      next: ({ cotizaciones, clientes, proyectos }) => {
        this.stats[2].value = cotizaciones.length;
        
        const totalValor = cotizaciones.reduce((acc, c) => acc + (c.costoTotal || 0), 0);
        this.stats[3].value = `$${(totalValor / 1000000).toFixed(1)}M`; // Formato a millones
        
        this.recentQuotations = cotizaciones.slice(0, 4).map(c => {
          const clienteObj = clientes.find((user: any) => Number(user.id) === Number(c.usuarioId));
          const proyectoObj = proyectos.find((p: any) => Number(p.id) === Number(c.estructuraId));
          return {
            cliente: clienteObj ? `${clienteObj.nombre} ${clienteObj.apellido}`.trim() : `Cliente #${c.usuarioId}`,
            proyecto: proyectoObj ? proyectoObj.title : (Number(c.estructuraId) === 0 ? 'Modelo sin guardar' : `Proyecto #${c.estructuraId}`),
            valor: `$${(c.costoTotal || 0).toLocaleString('es-CO')}`,
            estado: c.estado || 'Pendiente'
          };
        });
        this.isLoadingCotizaciones = false;
      },
      error: (err) => {
        console.error('Error cargando cotizaciones:', err);
        this.isLoadingCotizaciones = false;
      }
    });
  });
}

  getInitials(nombre: string, apellido: string): string {
    return `${nombre[0]}${apellido[0]}`.toUpperCase();
  }

  // Para clientes — recibe boolean
  getEstadoBadge(estado: boolean): string {
    return estado ? 'badge-activo' : 'badge-inactivo';
  }

  // Para cotizaciones quemadas — recibe string
  getCotizacionBadge(estado: string): string {
    switch (estado) {
      case 'Completado': return 'badge-completado';
      case 'En proceso': return 'badge-proceso';
      case 'Pendiente':  return 'badge-pendiente';
      default:           return '';
    }
  }
}
