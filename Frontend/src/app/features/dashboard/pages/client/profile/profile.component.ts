import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClienteService } from '../../../../../core/services/cliente.service';
import { AuthService } from '../../../../../core/services/auth.service';
import {ProyectoService} from "../../../../../core/services/proyecto.service";
import { Usuario } from '../../../../../core/models/usuario.model';
import { HttpClient } from '@angular/common/http';
import { AdminService } from '../../../../../core/services/admin.service';

@Component({
  selector: 'app-profile',
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {

  editMode          = false;
  passwordEmailSent = false;

  user: Usuario | null = null;

  departamentos: any[] = [];
  municipiosDisponibles: any[] = [];
  proyectosCount = 0;

  editData = {
    nombre:   '',
    apellido: '',
    telefono: '',
    departamento: '',
    municipio: ''
  };

  errors: { [key: string]: string } = {};

  constructor(
    private clienteService: ClienteService,
    private authService: AuthService,
    private proyectoService: ProyectoService,
    private adminService: AdminService,
    private http: HttpClient,
  ) {}

  ngOnInit(): void {
    const usuarioActual = this.authService.getUser();

    if (!usuarioActual?.id) {
      console.error('❌ No hay usuario logueado');
      return;
    }

    this.clienteService.getPerfil(usuarioActual.id).subscribe({
      next: (cliente) => {
        this.user = cliente;

        this.editData = {
          nombre:      cliente.nombre,
          apellido:    cliente.apellido,
          telefono:    cliente.telefono,
          departamento: cliente.departamento || '',
          municipio:   cliente.municipio || ''
        };

        if (cliente.departamento) {
          this.loadMunicipios(cliente.departamento);
        }
      },
      error: (err) => console.error('❌ Error cargando perfil:', err)
    });

    this.cargarDepartamentos();

    if (usuarioActual.email) {
      this.proyectoService.getMisProyectos(usuarioActual.id, usuarioActual.email).subscribe({
        next: (proyectos) => this.proyectosCount = proyectos.length,
        error: (err) => console.error('❌ Error cargando proyectos:', err)
      });
    }
  }

  // --------------------------------------------------
  // HELPERS
  // --------------------------------------------------
  getInitials(): string {
    if (!this.user) return '';
    return `${this.user.nombre[0]}${this.user.apellido[0]}`.toUpperCase();
  }

  // --------------------------------------------------
  // EDICIÓN DE PERFIL
  // --------------------------------------------------
  enableEdit(): void {
    if (!this.user) return;
    this.editData = {
      nombre:   this.user.nombre,
      apellido: this.user.apellido,
      telefono: this.user.telefono,
      departamento: this.user.departamento || '',
      municipio: this.user.municipio || ''
    };
    this.errors   = {};
    this.editMode = true;
  }

  cancelEdit(): void {
    this.errors   = {};
    this.editMode = false;
  }

  private validateProfile(): boolean {
    this.errors = {};
    const soloLetras    = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    const telefonoRegex = /^[\d\s\+\-\(\)]{7,15}$/;

    if (!this.editData.nombre.trim()) {
      this.errors['nombre'] = 'El nombre es obligatorio.';
    } else if (!soloLetras.test(this.editData.nombre)) {
      this.errors['nombre'] = 'Solo se permiten letras.';
    } else if (this.editData.nombre.trim().length < 2) {
      this.errors['nombre'] = 'Mínimo 2 caracteres.';
    } else if (this.editData.nombre.trim().length > 30) {
      this.errors['nombre'] = 'Máximo 30 caracteres.';
    }

    if (!this.editData.apellido.trim()) {
      this.errors['apellido'] = 'El apellido es obligatorio.';
    } else if (!soloLetras.test(this.editData.apellido)) {
      this.errors['apellido'] = 'Solo se permiten letras.';
    } else if (this.editData.apellido.trim().length < 2) {
      this.errors['apellido'] = 'Mínimo 2 caracteres.';
    } else if (this.editData.apellido.trim().length > 30) {
      this.errors['apellido'] = 'Máximo 30 caracteres.';
    }

    if (!this.editData.telefono.trim()) {
      this.errors['telefono'] = 'El teléfono es obligatorio.';
    } else if (!/^[0-9]{10}$/.test(this.editData.telefono)) {
      this.errors['telefono'] = 'El teléfono debe tener exactamente 10 dígitos.';
    }

    return Object.keys(this.errors).length === 0;
  }

  saveChanges(): void {
    if (!this.validateProfile() || !this.user) return;

    this.clienteService.actualizarPerfil(this.editData).subscribe({
      next: (updated) => {
        this.user     = updated;
        this.editData = {
          nombre:   updated.nombre,
          apellido: updated.apellido,
          telefono: updated.telefono,
          departamento: updated.departamento || '',
          municipio: updated.municipio || ''
        };
        this.editMode = false;
        this.errors   = {};
      },
      error: (err) => console.error('❌ Error actualizando perfil:', err)
    });
  }

  // --------------------------------------------------
  // RECUPERACIÓN DE CONTRASEÑA — Opción A
  // Llama a Auth0 directamente desde el frontend
  // No necesita endpoint en el backend
  // --------------------------------------------------
  sendPasswordReset(): void {
    if (!this.user?.email) return;

    this.clienteService.cambiarPassword().subscribe({
      next: () => {
        this.passwordEmailSent = true;
      },
      error: (err) => console.error('Error enviando reset:', err)
    });
  }

  cargarDepartamentos(): void {
    this.adminService.getDepartamentos().subscribe({
      next: (data) => this.departamentos = data,
      error: (err) => console.error('Error cargando departamentos', err)
    });
  }

  onDepartamentoChange(event: any): void {
    const depto = event.target.value;

    this.editData.municipio = '';

    this.loadMunicipios(depto);
  }

  loadMunicipios(departamentoName: string): void {
    const departamento = this.departamentos.find(
      d => d.name === departamentoName
    );

    if (!departamento) {
      this.municipiosDisponibles = [];
      return;
    }

    this.http
      .get<any[]>(`https://api-colombia.com/api/v1/Department/${departamento.id}/cities`)
      .subscribe({
        next: (cities) => {
          this.municipiosDisponibles = cities;
        }
      });
  }
}
