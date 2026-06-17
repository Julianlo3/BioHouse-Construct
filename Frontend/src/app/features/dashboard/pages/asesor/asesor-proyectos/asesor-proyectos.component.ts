import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AsesorService } from '../../../../../core/services/asesor.service';
import {
  Proyecto,
  EstadoProyectoEnum,
} from '../../../../../core/models/proyecto.model';
import { AuthService } from '../../../../../core/services/auth.service';

@Component({
  selector: 'app-asesor-proyectos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './asesor-proyectos.component.html',
  styleUrl: './asesor-proyectos.component.css',
})
export class AsesorProyectosComponent implements OnInit {
  searchTerm = '';
  selectedEstado = '';
  proyectos: Proyecto[] = [];
  loading = true;

  showEstadoModal = false;
  proyectoToEdit: Proyecto | null = null;
  newEstado: EstadoProyectoEnum = EstadoProyectoEnum.PENDIENTE;
  guardandoEstado = false;

  feedbackMessage = '';
  feedbackType: 'success' | 'error' = 'success';
  showFeedback = false;
  private feedbackTimeout?: ReturnType<typeof setTimeout>;

  readonly estadosProyecto = [
    EstadoProyectoEnum.PENDIENTE,
    EstadoProyectoEnum.EN_CONTACTO,
    EstadoProyectoEnum.EN_NEGOCIACION,
    EstadoProyectoEnum.CERRADO,
    EstadoProyectoEnum.RECHAZADO,
  ];

  constructor(
    private asesorService: AsesorService,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.cargarProyectos();
  }

  cargarProyectos(): void {
    const user = this.authService.getUser();
    if (!user?.id) return;

    this.asesorService
      .getProyectosAsignados(user.id)
      .pipe(catchError(() => of([])))
      .subscribe((asignaciones) => {
        this.proyectos = asignaciones.map((a) => ({
          id: a.proyectoId,
          nombre: `Proyecto #${a.proyectoId}`,
          usuarioId: a.clienteId || 0,
          ancho: 0,
          largo: 0,
          numeroPisos: 0,
          puertas: 0,
          ventanas: 0,
          area: 0,
          fecha: a.fechaAsignacion || '',
          estado: a.estado as EstadoProyectoEnum,
          clienteNombre: '',
          clienteApellido: '',
          clienteEmail: '',
          clienteTelefono: '',
          description: '',
          city: '',
          department: '',
        }));

        this.asesorService
          .getProyectosAsignadosConClientes(user.id)
          .pipe(catchError(() => of([])))
          .subscribe((proyectos) => {
            if (proyectos.length > 0) {
              this.proyectos = proyectos;
            }
            this.loading = false;
          });
      });
  }

  get filteredProyectos(): Proyecto[] {
    return this.proyectos.filter((p) => {
      const matchSearch = p.nombre
        .toLowerCase()
        .includes(this.searchTerm.toLowerCase());
      const matchEstado = this.selectedEstado
        ? p.estado === this.selectedEstado
        : true;
      return matchSearch && matchEstado;
    });
  }

  getNombreCliente(p: Proyecto): string {
    if (p.clienteNombre) {
      return `${p.clienteNombre} ${p.clienteApellido || ''}`.trim();
    }
    return p.usuarioId ? `Cliente #${p.usuarioId}` : 'Sin cliente vinculado';
  }

  getEstadoBadge(estado: EstadoProyectoEnum | string): string {
  switch (estado) {
    case EstadoProyectoEnum.CERRADO:
      return 'badge-activo';        
    case EstadoProyectoEnum.EN_NEGOCIACION:
      return 'badge-warning';       
    case EstadoProyectoEnum.EN_CONTACTO:
      return 'badge-warning';       
    case EstadoProyectoEnum.RECHAZADO:
      return 'badge-bloqueado';    
    case EstadoProyectoEnum.PENDIENTE:
    default:
      return 'badge-inactivo';      
  }
}

  openEstadoModal(proyecto: Proyecto): void {
    this.proyectoToEdit = proyecto;
    this.newEstado = proyecto.estado;
    this.showEstadoModal = true;
  }

  closeEstadoModal(): void {
    this.showEstadoModal = false;
    this.proyectoToEdit = null;
    this.guardandoEstado = false;
  }

  saveEstado(): void {
    if (!this.proyectoToEdit || this.guardandoEstado) return;

    this.guardandoEstado = true;
    this.asesorService
      .actualizarEstadoProyecto(this.proyectoToEdit.id, this.newEstado)
      .subscribe({
        next: (_) => {
          // El backend devuelve null en este endpoint, así que actualizamos
          // el array local directamente usando proyectoToEdit que ya tenemos.
          const idx = this.proyectos.findIndex(
            (p) => p.id === this.proyectoToEdit!.id,
          );
          if (idx >= 0) {
            this.proyectos[idx] = {
              ...this.proyectos[idx],
              estado: this.newEstado,
            };
          }
          this.mostrarMensaje(
            'Estado del proyecto actualizado correctamente',
            'success',
          );
          this.closeEstadoModal();
        },
        error: () => {
          this.mostrarMensaje(
            'No se pudo actualizar el estado del proyecto',
            'error',
          );
          this.guardandoEstado = false;
        },
      });
  }

  cerrarMensaje(): void {
    this.showFeedback = false;
    if (this.feedbackTimeout) clearTimeout(this.feedbackTimeout);
  }

  private mostrarMensaje(mensaje: string, tipo: 'success' | 'error'): void {
    this.feedbackMessage = mensaje;
    this.feedbackType = tipo;
    this.showFeedback = true;
    if (this.feedbackTimeout) clearTimeout(this.feedbackTimeout);
    this.feedbackTimeout = setTimeout(() => this.cerrarMensaje(), 4500);
  }
}
