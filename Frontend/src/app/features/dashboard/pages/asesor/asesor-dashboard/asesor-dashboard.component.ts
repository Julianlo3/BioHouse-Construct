import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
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
    { icon: '🏗️', label: 'Proyectos asignados',     value: 0, sub: 'activos',         color: 'stat-green'  },
    { icon: '📄', label: 'Cotizaciones en gestión', value: 0, sub: 'pendientes',       color: 'stat-blue'   },
    { icon: '✅', label: 'Cotizaciones cerradas',   value: 0, sub: 'Este mes',         color: 'stat-yellow' },
    { icon: '⏳', label: 'En negociación',          value: 0, sub: 'Requieren atención', color: 'stat-purple' },
  ];

  recentProyectos: any[] = [];
  recentCotizaciones: any[] = [];
  isLoadingProyectos = true;
  isLoadingCotizaciones = true;
  proyectosAsignados: Set<number> = new Set(); // IDs de proyectos asignados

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
    // Obtener proyectos asignados
    const currentUser = this.authService.getUser();
    if (currentUser && currentUser.id) {
      this.asesorService.getProyectosAsignadosConClientes(currentUser.id).subscribe({
        next: (proyectos) => {
          // Guardar los IDs de proyectos asignados
          this.proyectosAsignados = new Set(proyectos.map(p => p.id));

          this.recentProyectos = (proyectos || []).slice(0, 4).map(p => ({
            id: p.id,
            nombre: p.nombre,
            cliente: p.clienteNombre
              ? `${p.clienteNombre} ${p.clienteApellido || ''}`.trim()
              : (p.usuarioId ? `Cliente #${p.usuarioId}` : 'Sin cliente'),
            fecha: p.fecha,
            estado: p.estado
          }));
          this.stats[0].value = (proyectos || []).length;
          this.isLoadingProyectos = false;

          // Cargar cotizaciones después de obtener proyectos asignados
          this.cargarCotizacionesAsignadas();
        },
        error: (err) => {
          console.error('Error cargando proyectos del asesor:', err);
          this.recentProyectos = [];
          this.isLoadingProyectos = false;
          // Intentar cargar cotizaciones de todas formas
          this.cargarCotizacionesAsignadas();
        }
      });
    } else {
      this.isLoadingProyectos = false;
      this.cargarCotizacionesAsignadas();
    }
  }

  cargarCotizacionesAsignadas(): void {
    // Cargar cotizaciones
    import('rxjs').then(({ forkJoin }) => {
      forkJoin({
        cotizaciones: this.cotizacionService.getMisCotizaciones(),
        clientes: this.adminService.getClientes(),
        proyectos: this.adminService.getAllProyectos()
      }).subscribe({
        next: ({ cotizaciones, clientes, proyectos }) => {
          // Filtrar cotizaciones por proyectos asignados al asesor
          const cotizacionesAsignadas = cotizaciones.filter(c => this.proyectosAsignados.has(c.estructuraId));

          this.stats[1].value = cotizacionesAsignadas.filter(c => c.estado === 'Pendiente').length;
          this.stats[2].value = cotizacionesAsignadas.filter(c => c.estado === 'Cerrado').length;
          this.stats[3].value = cotizacionesAsignadas.filter(c => c.estado === 'En negociación').length;

          this.recentCotizaciones = cotizacionesAsignadas.slice(0, 4).map(c => {
            const clienteObj = clientes.find((user: any) => Number(user.id) === Number(c.usuarioId));
            const proyectoObj = proyectos.find((p: any) => Number(p.id) === Number(c.estructuraId));
            return {
              cliente: clienteObj ? `${clienteObj.nombre} ${clienteObj.apellido}`.trim() : `Cliente #${c.usuarioId}`,
              proyecto: proyectoObj ? proyectoObj.title : (Number(c.estructuraId) === 0 ? 'Modelo sin guardar' : `Proyecto #${c.estructuraId}`),
              valor: `$${(c.costoTotal || 0).toLocaleString('es-CO')}`,
              estado: c.estado
            };
          });
          this.isLoadingCotizaciones = false;
        },
        error: (err) => {
          console.error('Error cargando cotizaciones:', err);
          this.recentCotizaciones = [];
          this.isLoadingCotizaciones = false;
        }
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