import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../../../core/services/auth.service';
import { AsesorService } from '../../../../../core/services/asesor.service';

interface Cliente {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  proyectos: number;
  fechaRegistro: string;
  ultimaSesion: string;
  estado: string;
}

@Component({
  selector: 'app-asesor-clientes',
  imports: [CommonModule, FormsModule],
  templateUrl: './asesor-clientes.component.html',
  styleUrl: './asesor-clientes.component.css'
})
export class AsesorClientesComponent {

  searchTerm = '';
  selectedEstado = '';

  showDetailModal = false;
  selectedCliente: Cliente | null = null;

  clientes: Cliente[] = [];
  isLoading = true;

  constructor(
    private authService: AuthService,
    private asesorService: AsesorService
  ) {}

  ngOnInit(): void {
    const currentUser = this.authService.getUser();
    if (currentUser) {
      this.asesorService.getAsesores().subscribe({
        next: (asesores) => {
          const miAsesor = asesores.find(a => a.correo === currentUser.email);
          const misClientes = miAsesor?.clientes || [];

          this.clientes = misClientes.map(c => ({
            id: c.id,
            nombre: c.nombre,
            apellido: c.apellido,
            correo: c.correo,
            telefono: c.telefono,
            proyectos: 0,
            fechaRegistro: 'No disponible',
            ultimaSesion: 'No disponible',
            estado: 'Activo'
          }));
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Error cargando clientes del asesor:', err);
          this.isLoading = false;
        }
      });
    } else {
      this.isLoading = false;
    }
  }

  get filteredClientes(): Cliente[] {
    return this.clientes.filter(c => {
      const matchSearch =
        c.nombre.toLowerCase().includes(this.searchTerm.toLowerCase())   ||
        c.apellido.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        c.correo.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchEstado = this.selectedEstado ? c.estado === this.selectedEstado : true;
      return matchSearch && matchEstado;
    });
  }

  getBadgeClass(estado: string): string {
    return estado === 'Activo' ? 'badge-activo' : 'badge-inactivo';
  }

  getInitials(nombre: string, apellido: string): string {
    return `${nombre[0]}${apellido[0]}`.toUpperCase();
  }

  openDetail(cliente: Cliente): void {
    this.selectedCliente = cliente;
    this.showDetailModal = true;
  }

  closeDetail(): void {
    this.showDetailModal = false;
    this.selectedCliente = null;
  }
}