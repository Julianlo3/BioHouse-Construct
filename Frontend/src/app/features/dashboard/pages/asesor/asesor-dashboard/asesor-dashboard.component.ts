import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AdminService } from '../../../../../core/services/admin.service';
import { CotizacionService } from '../../../../../core/services/cotizacion.service';
import { AsesorService } from '../../../../../core/services/asesor.service';
import { AuthService } from '../../../../../core/services/auth.service';

@Component({
  selector: 'app-asesor-dashboard',
  imports: [CommonModule, RouterModule],
  templateUrl: './asesor-dashboard.component.html',
  styleUrl: './asesor-dashboard.component.css'
})
export class AsesorDashboardComponent implements OnInit {

  today = new Date();

  stats = [
    { icon: '🏗️', label: 'Proyectos asignados',     value: 0, sub: 'activos',           color: 'stat-green'  },
    { icon: '📄', label: 'Cotizaciones en gestión', value: 0, sub: 'pendientes',         color: 'stat-blue'   },
    { icon: '✅', label: 'Cotizaciones cerradas',   value: 0, sub: 'Este mes',           color: 'stat-yellow' },
    { icon: '⏳', label: 'En negociación',          value: 0, sub: 'Requieren atención', color: 'stat-purple' },
  ];

  recentProyectos: any[] = [];
  recentCotizaciones: any[] = [];
  isLoadingProyectos = true;
  isLoadingCotizaciones = true;
  proyectosAsignados: Set<number> = new Set();

  constructor(
    private adminService: AdminService,
    private cotizacionService: CotizacionService,
    private asesorService: AsesorService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    const currentUser = this.authService.getUser();
    if (!currentUser?.id) {
      this.isLoadingProyectos = false;
      this.isLoadingCotizaciones = false;
      return;
    }

    this.asesorService.getProyectosAsignados(currentUser.id).pipe(
      catchError(err => {
        console.error('Error cargando asignaciones del asesor:', err);
        this.isLoadingProyectos = false;
        this.isLoadingCotizaciones = false;
        return of([]);
      })
    ).subscribe(asignaciones => {
      this.stats[0].value = asignaciones.length;

      if (asignaciones.length === 0) {
        this.recentProyectos = [];
        this.isLoadingProyectos = false;
        this.cargarCotizacionesAsignadas();
        return;
      }

      this.proyectosAsignados = new Set(asignaciones.map(a => a.proyectoId));

      this.asesorService.getProyectosAsignadosConClientes(currentUser.id).pipe(
        catchError(err => {
          console.warn('No se pudieron enriquecer proyectos con datos de clientes:', err);
          this.isLoadingProyectos = false;
          this.cargarCotizacionesAsignadas();
          return of([]);
        })
      ).subscribe(proyectos => {
        if (proyectos.length > 0) {
          this.proyectosAsignados = new Set(proyectos.map(p => p.id));
          this.recentProyectos = proyectos.slice(0, 4).map(p => ({
            id: p.id,
            nombre: p.nombre,
            cliente: p.clienteNombre
              ? `${p.clienteNombre} ${p.clienteApellido || ''}`.trim()
              : (p.usuarioId ? `Cliente #${p.usuarioId}` : 'Sin cliente'),
            fecha: p.fecha,
            estado: p.estado
          }));
        }
        this.isLoadingProyectos = false;
        this.cargarCotizacionesAsignadas();
      });
    });
  }

  cargarCotizacionesAsignadas(): void {
    if (this.proyectosAsignados.size === 0) {
      this.isLoadingCotizaciones = false;
      return;
    }

    this.adminService.getClientes().pipe(
      catchError(err => {
        console.error('Error cargando clientes:', err);
        this.isLoadingCotizaciones = false;
        return of([]);
      })
    ).subscribe(() => {
      this.stats[1].value = 0;
      this.stats[2].value = 0;
      this.stats[3].value = 0;
      this.recentCotizaciones = [];
      this.isLoadingCotizaciones = false;
    });
  }

  getBadgeClass(estado: string): string {
    switch (estado) {
      case 'Activo':          return 'badge-activo';
      case 'Inactivo':        return 'badge-inactivo';
      case 'Pendiente':       return 'badge-pendiente';
      case 'En contacto':     return 'badge-contacto';
      case 'En negociación':  return 'badge-negociacion';
      case 'Cerrado':         return 'badge-cerrado';
      case 'Rechazado':       return 'badge-rechazado';
      default:                return '';
    }
  }

  getInitials(nombre: string): string {
    const parts = nombre.split(' ');
    return parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : nombre[0].toUpperCase();
  }
}
