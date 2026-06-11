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

    import('rxjs').then(({ forkJoin }) => {
      forkJoin({
        cotizaciones: this.cotizacionService.getMisCotizaciones(),
        clientes: this.adminService.getClientes(),
        proyectos: this.adminService.getAllProyectos()
      }).pipe(
        catchError(err => {
          console.error('Error cargando cotizaciones del asesor:', err);
          this.isLoadingCotizaciones = false;
          return of(null);
        })
      ).subscribe(result => {
        if (!result) return;

        const { cotizaciones, clientes, proyectos } = result;

        // Filtrar solo cotizaciones de proyectos asignados al asesor
        const cotizacionesAsignadas = cotizaciones.filter(c =>
          this.proyectosAsignados.has(c.estructuraId)
        );

        // Actualizar stats
        this.stats[1].value = cotizacionesAsignadas.filter(
          c => c.estado === 'Pendiente' || c.estado === 'En contacto'
        ).length;
        this.stats[2].value = cotizacionesAsignadas.filter(
          c => c.estado === 'Cerrado'
        ).length;
        this.stats[3].value = cotizacionesAsignadas.filter(
          c => c.estado === 'En negociación'
        ).length;

        // Poblar cotizaciones recientes (máximo 4)
        this.recentCotizaciones = cotizacionesAsignadas.slice(0, 4).map(c => {
          const clienteObj = clientes.find((u: any) => Number(u.id) === Number(c.usuarioId));
          const proyectoObj = proyectos.find((p: any) => Number(p.id) === Number(c.estructuraId));
          return {
            cliente: clienteObj
              ? `${clienteObj.nombre} ${clienteObj.apellido || ''}`.trim()
              : `Cliente #${c.usuarioId}`,
            proyecto: proyectoObj
              ? proyectoObj.title
              : (Number(c.estructuraId) === 0 ? 'Modelo sin guardar' : `Proyecto #${c.estructuraId}`),
            valor: c.costoTotal
              ? `$${Number(c.costoTotal).toLocaleString('es-CO')}`
              : '—',
            estado: c.estado
          };
        });

        this.isLoadingCotizaciones = false;
      });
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
