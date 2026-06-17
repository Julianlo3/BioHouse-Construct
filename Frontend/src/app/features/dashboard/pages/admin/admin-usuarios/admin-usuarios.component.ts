import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../../../core/services/admin.service';
import { Usuario } from '../../../../../core/models/usuario.model';
import { HttpClient } from '@angular/common/http';

interface Cliente {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  departamento: string;
  municipio: string;
  fechaRegistro: string;
  ultimaSesion: string;
  estado: boolean;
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
  clientes: Usuario[] = [];

  departamentos: any[] = [];
  municipiosDisponibles: any[] = [];
  regions: string[] = [];

  // MODAL DETALLE
  showDetailModal = false;
  selectedCliente: Cliente | null = null;

  // MODAL ESTADO
  showEstadoModal = false;
  clienteToEdit: Cliente | null = null;
  newEstado = true;
  modalPosition: { top: number; left: number } | null = null;

  constructor(
    private adminService: AdminService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {

    this.cargarDepartamentos();
    // Cargar clientes desde el backend
      this.adminService.getClientes().subscribe({
    next: (clientes) => {
      this.clientes = [...clientes]
        .sort((a, b) =>
          new Date(b.fechaRegistro).getTime() -
          new Date(a.fechaRegistro).getTime()
        )
          this.regions = Array.from(
            new Set(
              this.clientes
                .map(c => c.departamento)
                .filter(Boolean)
            )
          ).sort();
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
      const matchRegion = this.selectedRegion ? (c.departamento || '') === this.selectedRegion: true;
      return matchSearch && matchEstado && matchRegion;
    });
  }

  getEstadoBadge(estado: boolean): string {
    return estado ? 'badge-activo' : 'badge-inactivo';
  }

  getInitials(nombre: string, apellido: string): string {
    return `${nombre[0]}${apellido[0]}`.toUpperCase();
  }

  // DETALLE
  openDetail(cliente: Cliente, event?: MouseEvent): void {
    this.selectedCliente = cliente;
    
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

    this.showDetailModal = true;
  }

  closeDetail(): void {
    this.showDetailModal = false;
    this.selectedCliente = null;
    this.modalPosition = null;
  }

  // CAMBIAR ESTADO
  openEstadoModal(cliente: Cliente, event?: MouseEvent): void {
    this.clienteToEdit = cliente;
    this.newEstado = cliente.estado;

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

    this.showEstadoModal = true;
  }

  closeEstadoModal(): void {
    this.showEstadoModal = false;
    this.clienteToEdit = null;
    this.newEstado = true;
    this.modalPosition = null;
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

  cargarDepartamentos(): void {
    this.adminService.getDepartamentos().subscribe({
      next: (data) => this.departamentos = data,
      error: (err) => console.error('Error cargando departamentos', err)
    });
  }

onDepartamentoChange(departamentoName: string): void {

  const departamento = this.departamentos.find(
    d => d.name === departamentoName
  );

  if (!departamento) {
    this.municipiosDisponibles = [];
    return;
  }

  this.http
    .get<any[]>(
      `https://api-colombia.com/api/v1/Department/${departamento.id}/cities`
    )
    .subscribe({
      next: (cities) => {
        this.municipiosDisponibles = cities;
      },
      error: (err) => {
        console.error('Error cargando municipios', err);
        this.municipiosDisponibles = [];
      }
    });
}

}
