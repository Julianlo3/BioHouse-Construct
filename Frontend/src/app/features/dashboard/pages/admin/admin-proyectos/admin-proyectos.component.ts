import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, AsignacionProyecto, AsignarProyectoRequest } from '../../../../../core/services/admin.service';
import { Model3DResponseUnique } from '../../../../../features/model/DTO/dto';
import { Usuario } from '../../../../../core/models/usuario.model';

interface Asesor {
  id: number;
  nombre: string;
  apellido: string;
  email?: string;
  telefono?: string;
}

@Component({
  selector: 'app-admin-proyectos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-proyectos.component.html',
  styleUrl: './admin-proyectos.component.css'
})
export class AdminProyectosComponent implements OnInit {

  searchTerm = '';
  selectedEstado = '';
  
  proyectos: Model3DResponseUnique[] = [];
  asesores: Asesor[] = [];
  asignacionesPorProyecto: Map<number, number> = new Map();
  clientesPorId: Map<number, Usuario> = new Map();

  // MODAL ASIGNAR ASESOR
  showAsesorModal = false;
  proyectoToAssignAsesor: Model3DResponseUnique | null = null;
  selectedAsesorId: number | null = null;

  // MENSAJES DE FEEDBACK
  feedbackMessage = '';
  feedbackType: 'success' | 'error' = 'success';
  showFeedback = false;
  private feedbackTimeout?: ReturnType<typeof setTimeout>;

  constructor(
    private adminService: AdminService
  ) {}

  ngOnInit(): void {
    // Cargar proyectos del monolito
    this.adminService.getAllProyectos().subscribe({
      next: (proyectos) => {
        this.proyectos = proyectos || [];
      },
      error: (err) => {
        console.error('Error cargando proyectos:', err);
      }
    });

    // Cargar asesores disponibles
    this.adminService.getAsesores().subscribe({
      next: (asesoresData) => {
        this.asesores = asesoresData.map(a => ({
          id: a.id,
          nombre: a.nombre,
          apellido: a.apellido,
          email: a.email,
          telefono: a.telefono
        }));
      },
      error: (err) => console.error('Error cargando asesores:', err)
    });

    this.adminService.getClientes().subscribe({
      next: (clientes) => {
        this.clientesPorId = new Map((clientes || []).map(c => [c.id, c]));
      },
      error: (err) => console.error('Error cargando clientes:', err)
    });

    this.cargarAsignaciones();
  }

  private buildAsignacionPayload(
    proyecto: Model3DResponseUnique,
    asesorId: number
  ): AsignarProyectoRequest {
    const cliente = proyecto.ownerId ? this.clientesPorId.get(proyecto.ownerId) : undefined;
    return {
      asesorId,
      proyectoId: proyecto.id,
      clienteId: proyecto.ownerId,
      title: proyecto.title,
      description: proyecto.description,
      city: proyecto.city,
      department: proyecto.department,
      status: proyecto.state || 'Inicio',
      clienteNombre: cliente?.nombre,
      clienteApellido: cliente?.apellido,
      clienteEmail: cliente?.email,
      clienteTelefono: cliente?.telefono
    };
  }

  private cargarAsignaciones(): void {
    this.adminService.getAsignacionesActivas().subscribe({
      next: (asignaciones) => this.actualizarMapaAsignaciones(asignaciones),
      error: (err) => console.error('Error cargando asignaciones:', err)
    });
  }

  private actualizarMapaAsignaciones(asignaciones: AsignacionProyecto[]): void {
    this.asignacionesPorProyecto = new Map(
      asignaciones.map(a => [a.proyectoId, a.asesorId])
    );
  }

  get filteredProyectos(): Model3DResponseUnique[] {
    return this.proyectos.filter(p => {
      const matchSearch = (p.title || '').toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchSearch;
    });
  }

  getEstadoBadge(estado?: string): string {
    if (!estado) return 'badge-inactivo';
    switch (estado) {
      case 'Completado':
        return 'badge-activo';
      case 'En proceso':
        return 'badge-warning';
      case 'Pendiente':
      case 'Borrador':
      case 'Inicio':
      default:
        return 'badge-inactivo';
    }
  }

  getAsesorNombre(asesorId: number | null | undefined): string {
    if (!asesorId) return 'Sin asesor';
    const asesor = this.asesores.find(a => a.id === asesorId);
    return asesor ? `${asesor.nombre} ${asesor.apellido}` : 'Sin asesor';
  }

  // ASIGNAR ASESOR MODAL
  openAsesorModal(proyecto: Model3DResponseUnique): void {
    this.proyectoToAssignAsesor = proyecto;
    this.selectedAsesorId = this.asignacionesPorProyecto.get(proyecto.id) ?? null;
    this.showAsesorModal = true;
  }

  closeAsesorModal(): void {
    this.showAsesorModal = false;
    this.proyectoToAssignAsesor = null;
    this.selectedAsesorId = null;
  }

  getAsesorIdProyecto(proyectoId: number): number | null {
    return this.asignacionesPorProyecto.get(proyectoId) ?? null;
  }

  saveAsesor(): void {
    if (!this.proyectoToAssignAsesor) {
      this.closeAsesorModal();
      return;
    }

    const proyecto = this.proyectoToAssignAsesor;
    const asesorActual = this.asignacionesPorProyecto.get(proyecto.id);

    if (!this.selectedAsesorId) {
      if (!asesorActual) {
        this.closeAsesorModal();
        return;
      }
      this.adminService.desasignarAsesorDeProyecto(proyecto.id).subscribe({
        next: () => {
          this.asignacionesPorProyecto.delete(proyecto.id);
          this.mostrarMensaje('Asesor desasignado correctamente', 'success');
          this.closeAsesorModal();
        },
        error: () => {
          this.mostrarMensaje('No se pudo desasignar el asesor. Intenta de nuevo.', 'error');
          this.closeAsesorModal();
        }
      });
      return;
    }

    if (asesorActual === this.selectedAsesorId) {
      this.mostrarMensaje('Este asesor ya estaba asignado al proyecto', 'success');
      this.closeAsesorModal();
      return;
    }

    this.adminService.asignarAsesorAProyecto(
      this.buildAsignacionPayload(proyecto, this.selectedAsesorId)
    ).subscribe({
      next: (asignacion) => {
        this.asignacionesPorProyecto.set(proyecto.id, asignacion.asesorId);
        this.mostrarMensaje('Asesor asignado correctamente', 'success');
        this.closeAsesorModal();
      },
      error: () => {
        this.mostrarMensaje('No se pudo asignar el asesor. Intenta de nuevo.', 'error');
        this.closeAsesorModal();
      }
    });
  }

  cerrarMensaje(): void {
    this.showFeedback = false;
    this.feedbackMessage = '';
    if (this.feedbackTimeout) {
      clearTimeout(this.feedbackTimeout);
    }
  }

  private mostrarMensaje(mensaje: string, tipo: 'success' | 'error'): void {
    this.feedbackMessage = mensaje;
    this.feedbackType = tipo;
    this.showFeedback = true;

    if (this.feedbackTimeout) {
      clearTimeout(this.feedbackTimeout);
    }

    this.feedbackTimeout = setTimeout(() => this.cerrarMensaje(), 4500);
  }
}
