import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Model3DResponseUnique } from '../../../../../features/model/DTO/dto';
import { ProyectoService } from '../../../../../core/services/proyecto.service';
import { AsesorService } from '../../../../../core/services/asesor.service';
import { AsignacionDTO, AsignarProyectoRequest } from '../../../../../core/models/asignacion.model';
import { AsesorBasico } from '../../../../../core/models/asesor.model';

@Component({
  selector: 'app-admin-proyectos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-proyectos.component.html',
  styleUrl: './admin-proyectos.component.css'
})
export class AdminProyectosComponent implements OnInit {

  searchTerm = '';
  loading = true;

  proyectos: Model3DResponseUnique[] = [];
  asesores: AsesorBasico[] = [];
  asignacionesPorProyecto: Map<number, number> = new Map();

  showAsesorModal = false;
  proyectoToAssignAsesor: Model3DResponseUnique | null = null;
  selectedAsesorId: number | null = null;
  cargandoAsesores = false;
  modalPosition: { top: number; left: number } | null = null;

  feedbackMessage = '';
  feedbackType: 'success' | 'error' = 'success';
  showFeedback = false;
  private feedbackTimeout?: ReturnType<typeof setTimeout>;
  private guardSaving = false;

  constructor(
    private proyectoService: ProyectoService,
    private asesorService: AsesorService
  ) {}

  ngOnInit(): void {
    forkJoin({
      proyectos: this.proyectoService.getAllProyectos(),
      asignaciones: this.asesorService.getAsignacionesActivas(),
      asesores: this.asesorService.getAsesores()
    }).subscribe({
      next: ({ proyectos, asignaciones, asesores }) => {
        this.proyectos = proyectos || [];
        this.asesores = asesores.map(a => ({
          id: a.id,
          nombre: a.nombre,
          apellido: a.apellido,
          email: a.correo,
          telefono: a.telefono
        }));
        this.asignacionesPorProyecto = new Map(
          (asignaciones || []).map(a => [a.proyectoId, a.asesorId])
        );
        this.loading = false;
      },
      error: (err) => {
        console.error('Error cargando datos:', err);
        this.loading = false;
      }
    });
  }

  private buildAsignacionPayload(
    proyecto: Model3DResponseUnique,
    asesorId: number
  ): AsignarProyectoRequest {
    return {
      asesorId,
      proyectoId: proyecto.id,
      clienteId: proyecto.ownerId
    };
  }

  trackByProyectoId(_index: number, p: Model3DResponseUnique): number {
    return p.id;
  }

  get filteredProyectos(): Model3DResponseUnique[] {
    return this.proyectos.filter(p => {
      const matchSearch = (p.title || '').toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchSearch;
    });
  }

  getAsesorNombre(asesorId: number | null | undefined): string {
    if (!asesorId) return 'Sin asesor';
    const asesor = this.asesores.find(a => a.id === asesorId);
    return asesor ? `${asesor.nombre} ${asesor.apellido}` : `Asesor #${asesorId}`;
  }

  openAsesorModal(proyecto: Model3DResponseUnique, event?: MouseEvent): void {
    this.proyectoToAssignAsesor = proyecto;
    this.selectedAsesorId = this.asignacionesPorProyecto.get(proyecto.id) ?? null;
    
    // Capturar posición del botón si existe el evento
    if (event && event.target) {
      const button = event.target as HTMLElement;
      const rect = button.getBoundingClientRect();
      const tableWrapper = document.querySelector('.table-wrapper') as HTMLElement;
      
      if (tableWrapper) {
        const tableRect = tableWrapper.getBoundingClientRect();
        this.modalPosition = {
          top: Math.max(0, rect.top - tableRect.top + tableWrapper.scrollTop - 50),
          left: Math.max(0, window.innerWidth / 2 - 200)
        };
      } else {
        this.modalPosition = {
          top: Math.max(0, rect.top - 50),
          left: Math.max(0, rect.left - 200)
        };
      }
    }

    this.showAsesorModal = true;

    if (this.asesores.length === 0) {
      this.cargandoAsesores = true;
      this.asesorService.getAsesores().subscribe({
        next: (data) => {
          this.asesores = data.map(a => ({
            id: a.id,
            nombre: a.nombre,
            apellido: a.apellido,
            email: a.correo,
            telefono: a.telefono
          }));
          this.cargandoAsesores = false;
        },
        error: () => this.cargandoAsesores = false
      });
    }
  }

  closeAsesorModal(): void {
    this.showAsesorModal = false;
    this.proyectoToAssignAsesor = null;
    this.selectedAsesorId = null;
    this.modalPosition = null;
    this.guardSaving = false;   // reset para la próxima operación
  }

  getAsesorIdProyecto(proyectoId: number): number | null {
    return this.asignacionesPorProyecto.get(proyectoId) ?? null;
  }

  saveAsesor(): void {
    if (this.guardSaving) return;   // evita doble llamada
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
      this.guardSaving = true;
      this.asesorService.desasignarAsesorDeProyecto(proyecto.id).subscribe({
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

    this.guardSaving = true;
    this.asesorService.asignarAsesorAProyecto(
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
