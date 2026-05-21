import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AsesorService } from '../../../../../core/services/asesor.service';
import { Proyecto, EstadoProyectoEnum } from '../../../../../core/models/proyecto.model';
import { AuthService } from '../../../../../core/services/auth.service';

@Component({
  selector: 'app-asesor-proyectos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './asesor-proyectos.component.html',
  styleUrl: './asesor-proyectos.component.css'
})
export class AsesorProyectosComponent implements OnInit {

  searchTerm = '';
  selectedEstado = '';
  proyectos: Proyecto[] = [];

  constructor(
    private asesorService: AsesorService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const user = this.authService.getUser();
    if (user && user.id) {
      this.asesorService.getProyectosAsignados(user.id).subscribe({
        next: (proyectos) => {
          this.proyectos = proyectos || [];
        },
        error: (err) => {
          console.warn('Endpoint de proyectos asignados aún no implementado en backend o error:', err);
        }
      });
    }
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
}
