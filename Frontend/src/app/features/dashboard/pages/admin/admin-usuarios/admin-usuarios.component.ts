import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../../../core/services/admin.service';
import { Usuario } from '../../../../../core/models/usuario.model';

interface Cliente {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  //departamento?: string;
  //municipio?: string;
  //proyectos: number;
  fechaRegistro: string;
  ultimaSesion: string;
  estado: boolean;
  //asesorId: number | null;
}

@Component({
  selector: 'app-admin-usuarios',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-usuarios.component.html',
  styleUrl: './admin-usuarios.component.css'
})
export class AdminUsuariosComponent implements OnInit {

  searchTerm = '';
  selectedEstado = '';
  selectedRegion = '';
  regions: string[] = [];
  clientes: Usuario[] = [];

 /* clientes: Cliente[] = [
    { id: 1, nombre: 'Juan',   apellido: 'Pérez',    correo: 'juan@ejemplo.com',   telefono: '+57 300 111 2233', departamento: 'Valle del Cauca', municipio: 'Cali', proyectos: 3, fechaRegistro: '01/01/2026', ultimaSesion: 'Hoy, 10:30 am',    estado: 'Activo',   asesorId: 1 },
    { id: 2, nombre: 'María',  apellido: 'López',    correo: 'maria@ejemplo.com',  telefono: '+57 311 222 3344', departamento: 'Antioquia', municipio: 'Medellín', proyectos: 1, fechaRegistro: '15/01/2026', ultimaSesion: 'Ayer, 3:15 pm',    estado: 'Activo',   asesorId: 2 },
    { id: 3, nombre: 'Carlos', apellido: 'Ruiz',     correo: 'carlos@ejemplo.com', telefono: '+57 322 333 4455', departamento: 'Bogotá D.C.', municipio: 'Bogotá', proyectos: 2, fechaRegistro: '20/01/2026', ultimaSesion: 'Hace 3 días',      estado: 'Inactivo', asesorId: 3 },
    { id: 4, nombre: 'Ana',    apellido: 'Martínez', correo: 'ana@ejemplo.com',    telefono: '+57 333 444 5566', departamento: 'Valle del Cauca', municipio: 'Palmira', proyectos: 4, fechaRegistro: '05/02/2026', ultimaSesion: 'Hoy, 8:00 am',     estado: 'Activo',   asesorId: 1 },
    { id: 5, nombre: 'Luis',   apellido: 'Gómez',    correo: 'luis@ejemplo.com',   telefono: '+57 344 555 6677', departamento: 'Cundinamarca', municipio: 'Soacha', proyectos: 1, fechaRegistro: '10/02/2026', ultimaSesion: 'Hace una semana',  estado: 'Inactivo', asesorId: null },
    { id: 6, nombre: 'Sofia',  apellido: 'Torres',   correo: 'sofia@ejemplo.com',  telefono: '+57 355 666 7788', departamento: 'Atlántico', municipio: 'Barranquilla', proyectos: 2, fechaRegistro: '14/02/2026', ultimaSesion: 'Hace 2 días',      estado: 'Activo',   asesorId: 2 },
  ];*/

  // MODAL DETALLE
  showDetailModal = false;
  selectedCliente: Cliente | null = null;

  // MODAL ESTADO
  showEstadoModal = false;
  clienteToEdit: Cliente | null = null;
  newEstado = true;

  constructor(
    private adminService: AdminService
  ) {}

  ngOnInit(): void {

    // Cargar clientes desde el backend
      this.adminService.getClientes().subscribe({
    next: (clientes) => {
      this.clientes = [...clientes]
        .sort((a, b) =>
          new Date(b.fechaRegistro).getTime() -
          new Date(a.fechaRegistro).getTime()
        )
    },
    error: (err) => console.error('❌ Error cargando clientes:', err)
  });
  }

  get filteredClientes(): Usuario[] {
    return this.clientes.filter(c => {
      const matchSearch =
        c.nombre.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        c.apellido.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        c.email.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchEstado = this.selectedEstado ? (c.estado ? 'Activo' : 'Inactivo') === this.selectedEstado : true;
      //const matchRegion = this.selectedRegion ? c.departamento === this.selectedRegion : true;
      return matchSearch && matchEstado;
      //return matchSearch && matchEstado && matchRegion;
    });
  }

  getEstadoBadge(estado: boolean): string {
    return estado ? 'badge-activo' : 'badge-inactivo';
  }

  getInitials(nombre: string, apellido: string): string {
    return `${nombre[0]}${apellido[0]}`.toUpperCase();
  }

  // DETALLE
  openDetail(cliente: Cliente): void {
    this.selectedCliente = cliente;
    this.showDetailModal = true;
  }

  closeDetail(): void {
    this.showDetailModal = false;
    this.selectedCliente = null;
  }

  // CAMBIAR ESTADO
  openEstadoModal(cliente: Cliente): void {
    this.clienteToEdit = cliente;
    this.newEstado = cliente.estado;
    this.showEstadoModal = true;
  }

  closeEstadoModal(): void {
    this.showEstadoModal = false;
    this.clienteToEdit = null;
    this.newEstado = true;
  }

saveEstado(): void {
  if (!this.clienteToEdit) return;

  this.adminService
    .cambiarEstadoUsuario(this.clienteToEdit.id, this.newEstado)
    .subscribe({
      next: (updated) => {
        const index = this.clientes.findIndex(c => c.id === updated.id);

        if (index !== -1) {
          this.clientes[index].estado = updated.estado;
          this.clientes = [...this.clientes]; // 🔥 refresca vista
        }

        this.closeEstadoModal();
      },
      error: (err) => {
        console.error('❌ Error actualizando estado:', err);
      }
    });
}

}
