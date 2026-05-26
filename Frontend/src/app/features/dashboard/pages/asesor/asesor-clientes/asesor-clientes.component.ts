import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../../../core/services/auth.service';
import { AsesorService } from '../../../../../core/services/asesor.service';
import { Proyecto } from '../../../../../core/models/proyecto.model';

interface Cliente {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  proyectosAsociados: number;
  nombresProyectos: string[];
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
    private asesorService: AsesorService
  ) {}

  ngOnInit(): void {
    const currentUser = this.authService.getUser();
    if (!currentUser?.id) {
      this.isLoading = false;
      return;
    }

    this.asesorService.getProyectosAsignadosConClientes(currentUser.id).subscribe({
      next: (proyectos) => {
        this.clientes = this.buildClientesFromProyectos(proyectos || []);
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error cargando clientes de proyectos:', err);
        this.isLoading = false;
      }
    });
  }

  private buildClientesFromProyectos(proyectos: Proyecto[]): Cliente[] {
    const clientesMap = new Map<number, Cliente>();

    for (const proyecto of proyectos) {
      const clientId = proyecto.usuarioId && proyecto.usuarioId > 0 ? proyecto.usuarioId : null;

      if (!clientId && !proyecto.clienteNombre) {
        continue;
      }

      const key = clientId ?? -(proyecto.id);

      const existente = clientesMap.get(key);
      if (existente) {
        existente.proyectosAsociados += 1;
        existente.nombresProyectos.push(proyecto.nombre);
        continue;
      }

      clientesMap.set(key, {
        id: clientId ?? 0,
        nombre: proyecto.clienteNombre || 'Cliente',
        apellido: proyecto.clienteApellido || '',
        correo: proyecto.clienteEmail || '—',
        telefono: proyecto.clienteTelefono || '—',
        proyectosAsociados: 1,
        nombresProyectos: [proyecto.nombre]
      });
    }

    return Array.from(clientesMap.values()).sort((a, b) =>
      `${a.nombre} ${a.apellido}`.localeCompare(`${b.nombre} ${b.apellido}`)
    );
  }

  get filteredClientes(): Cliente[] {
    return this.clientes.filter(c => {
      const term = this.searchTerm.toLowerCase();
      return (
        c.nombre.toLowerCase().includes(term) ||
        c.apellido.toLowerCase().includes(term) ||
        c.correo.toLowerCase().includes(term) ||
        c.nombresProyectos.some(p => p.toLowerCase().includes(term))
      );
    });
  }

  getInitials(nombre: string, apellido: string): string {
    return `${nombre?.[0] || ''}${apellido?.[0] || ''}`.toUpperCase();
  }
}
