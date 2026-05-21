import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../../../core/services/auth.service';
import { AsesorService } from '../../../../../core/services/asesor.service';
import { AdminService } from '../../../../../core/services/admin.service';
import { forkJoin } from 'rxjs';

interface Cliente {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  proyectosAsociados: number;
}

@Component({
  selector: 'app-asesor-clientes',
  imports: [CommonModule, FormsModule],
  templateUrl: './asesor-clientes.component.html',
  styleUrl: './asesor-clientes.component.css'
})
export class AsesorClientesComponent implements OnInit {

  searchTerm = '';

  clientes: Cliente[] = [];
  isLoading = true;

  constructor(
    private authService: AuthService,
    private asesorService: AsesorService,
    private adminService: AdminService
  ) {}

  ngOnInit(): void {
    const currentUser = this.authService.getUser();
    if (currentUser && currentUser.id) {
      forkJoin({
        proyectos: this.asesorService.getProyectosAsignados(currentUser.id),
        clientes: this.adminService.getClientes()
      }).subscribe({
        next: ({ proyectos, clientes }) => {
          // Extraer IDs únicos de clientes a partir de los proyectos y contar proyectos
          const clientProjectsCount: { [key: number]: number } = {};
          (proyectos || []).forEach(p => {
            clientProjectsCount[p.usuarioId] = (clientProjectsCount[p.usuarioId] || 0) + 1;
          });

          const uniqueClientIds = Object.keys(clientProjectsCount).map(id => parseInt(id, 10));

          this.clientes = (clientes || [])
            .filter(c => uniqueClientIds.includes(c.id))
            .map(c => ({
              id: c.id,
              nombre: c.nombre,
              apellido: c.apellido,
              correo: c.email,
              telefono: c.telefono,
              proyectosAsociados: clientProjectsCount[c.id]
            }));

          this.isLoading = false;
        },
        error: (err) => {
          console.error('Error cargando clientes de proyectos:', err);
          this.isLoading = false;
        }
      });
    } else {
      this.isLoading = false;
    }
  }

  get filteredClientes(): Cliente[] {
    return this.clientes.filter(c => {
      return c.nombre.toLowerCase().includes(this.searchTerm.toLowerCase())   ||
             c.apellido.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
             c.correo.toLowerCase().includes(this.searchTerm.toLowerCase());
    });
  }

  getInitials(nombre: string, apellido: string): string {
    return `${nombre?.[0] || ''}${apellido?.[0] || ''}`.toUpperCase();
  }
}