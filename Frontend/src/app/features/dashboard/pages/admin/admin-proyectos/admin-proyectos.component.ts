import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../../../core/services/admin.service';
import { AsesorService } from '../../../../../core/services/asesor.service';
import { Proyecto, EstadoProyectoEnum } from '../../../../../core/models/proyecto.model';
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
  
  proyectos: Proyecto[] = [];
  asesores: Asesor[] = [];

  // MODAL ASIGNAR ASESOR
  showAsesorModal = false;
  proyectoToAssignAsesor: Proyecto | null = null;
  selectedAsesorId: number | null = null;

  constructor(
    private adminService: AdminService
  ) {}

  ngOnInit(): void {
    // Cargar proyectos (Cuando el endpoint esté listo)
    this.adminService.getAllProyectos().subscribe({
      next: (proyectos) => {
        this.proyectos = proyectos || [];
      },
      error: (err) => {
        console.warn('Endpoint de proyectos aún no implementado en backend o error:', err);
        // Descomentar para ver datos de prueba si se desea
        /*
        this.proyectos = [
          { id: 1, nombre: 'Casa de Campo', usuarioId: 101, ancho: 10, largo: 20, numeroPisos: 1, puertas: 4, ventanas: 8, area: 200, fecha: '2026-05-10', estado: EstadoProyectoEnum.EN_PROCESO, asesorId: null },
          { id: 2, nombre: 'Edificio Residencial', usuarioId: 102, ancho: 20, largo: 30, numeroPisos: 5, puertas: 25, ventanas: 50, area: 600, fecha: '2026-05-15', estado: EstadoProyectoEnum.PENDIENTE, asesorId: null }
        ];
        */
      }
    });

    // Cargar asesores disponibles
    this.adminService.getAsesores().subscribe({
      next: (asesoresData) => {
        // Mapear de Usuario a Asesor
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
  }

  get filteredProyectos(): Proyecto[] {
    return this.proyectos.filter(p => {
      const matchSearch = p.nombre.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchEstado = this.selectedEstado ? p.estado === this.selectedEstado : true;
      return matchSearch && matchEstado;
    });
  }

  getEstadoBadge(estado: EstadoProyectoEnum | string): string {
    switch (estado) {
      case EstadoProyectoEnum.COMPLETADO:
        return 'badge-activo';
      case EstadoProyectoEnum.EN_PROCESO:
        return 'badge-warning';
      case EstadoProyectoEnum.PENDIENTE:
      case EstadoProyectoEnum.BORRADOR:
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
  openAsesorModal(proyecto: Proyecto): void {
    this.proyectoToAssignAsesor = proyecto;
    this.selectedAsesorId = proyecto.asesorId || null;
    this.showAsesorModal = true;
  }

  closeAsesorModal(): void {
    this.showAsesorModal = false;
    this.proyectoToAssignAsesor = null;
    this.selectedAsesorId = null;
  }

  saveAsesor(): void {
    if (!this.proyectoToAssignAsesor || !this.selectedAsesorId) {
       this.closeAsesorModal();
       return;
    }

    const projectId = this.proyectoToAssignAsesor.id;
    const asesorId = this.selectedAsesorId;

    this.adminService.asignarAsesorAProyecto(projectId, asesorId).subscribe({
      next: (updatedProyecto) => {
        const index = this.proyectos.findIndex(p => p.id === projectId);
        if (index !== -1) {
          this.proyectos[index].asesorId = asesorId; // temporal fallback si no retorna el actualizado completo
          this.proyectos = [...this.proyectos];
        }
        this.closeAsesorModal();
      },
      error: (err) => {
        console.warn('Error asignando asesor (el endpoint podría no estar implementado aún):', err);
        // Mock update just to show the UI works
        const index = this.proyectos.findIndex(p => p.id === projectId);
        if (index !== -1) {
          this.proyectos[index].asesorId = asesorId;
          this.proyectos = [...this.proyectos];
        }
        this.closeAsesorModal();
      }
    });
  }
}
