import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AsesorService } from '../../../../../core/services/asesor.service';
import { Asesor } from '../../../../../core/models/asesor.model';
import { AsignacionDTO } from '../../../../../core/models/asignacion.model';
import { AdminService } from '../../../../../core/services/admin.service';
import colombiaRaw from '../../../../../assets/colombia.json';

@Component({
  selector: 'app-admin-asesores',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-asesores.component.html',
  styleUrl: './admin-asesores.component.css'
})
export class AdminAsesoresComponent implements OnInit {

  searchTerm = '';
  filtroEstado: 'todos' | 'activos' | 'inactivos' = 'activos';
  selectedRegion: string = '';
  regions: string[] = [];
  readonly colombiaData: any[] = colombiaRaw;
  departamentos: string[] = [];
  municipiosDisponibles: string[] = [];

  // MODAL DETALLE
  showDetailModal = false;
  selectedAsesor: Asesor | null = null;

  // MODAL EDICIÓN
  showEditModal = false;
  asesorEnEdicion: Asesor | null = null;
  erroresValidacion: { [key: string]: string } = {};

  // MODAL CONFIRMACIÓN
  showConfirmModal = false;

  // MODAL ELIMINAR/DESHABILITAR
  showDeleteModal = false;
  asesorAEliminar: Asesor | null = null;

  // MODAL ACTIVAR ASESOR
  showActivateModal = false;
  asesorAActivar: Asesor | null = null;

  modalPosition: { top: number; left: number } | null = null;

  asesores: Asesor[] = [];
  proyectosPorAsesor: Map<number, number> = new Map();
  proyectosDetalle: any[] = [];
  cargandoProyectosDetalle = false;

  // FEEDBACK
  showFeedback = false;
  feedbackMessage = '';
  feedbackType: 'success' | 'error' = 'success';
  private feedbackTimeout?: ReturnType<typeof setTimeout>;

  constructor(
    private router: Router,
    private asesorService: AsesorService,
    private adminService: AdminService
  ) {}

  ngOnInit(): void {
    // Cargar departamentos desde JSON local (sin llamada HTTP)
    this.departamentos = this.colombiaData.map(d => d.departamento);
    this.cargarAsesores();
    this.cargarConteoProyectos();
  }

  cargarAsesores(): void {
    this.asesorService.getAsesores().subscribe({
      next: (asesores) => {
        this.asesores = asesores;
        const allRegions = this.asesores.map(a => a.departamento).filter(d => !!d) as string[];
        this.regions = Array.from(new Set(allRegions)).sort();
      },
      error: (err) => console.error('Error cargando asesores', err)
    });
  }

  private cargarConteoProyectos(): void {
    this.asesorService.getAsignacionesActivas().subscribe({
      next: (asignaciones) => {
        const conteo = new Map<number, number>();
        asignaciones.forEach(a => {
          conteo.set(a.asesorId, (conteo.get(a.asesorId) ?? 0) + 1);
        });
        this.proyectosPorAsesor = conteo;
      },
      error: (err) => console.error('Error cargando proyectos asignados:', err)
    });
  }

  getProyectosCount(asesorId: number): number {
    return this.proyectosPorAsesor.get(asesorId) ?? 0;
  }

  get filteredAsesores(): Asesor[] {
    let filtered = this.asesores.filter(a => {
      const matchSearch =
        (a.nombre || '').toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (a.apellido || '').toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (a.correo || '').toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchRegion = this.selectedRegion ? a.departamento === this.selectedRegion : true;
      return matchSearch && matchRegion;
    });

    if (this.filtroEstado === 'activos') {
      filtered = filtered.filter(a => a.estado === 'activo');
    } else if (this.filtroEstado === 'inactivos') {
      filtered = filtered.filter(a => a.estado === 'inactivo');
    }

    filtered.sort((a, b) => {
      if (a.estado === 'activo' && b.estado === 'inactivo') return -1;
      if (a.estado === 'inactivo' && b.estado === 'activo') return 1;
      return 0;
    });

    return filtered;
  }

  get totalAsesores(): number {
    return this.asesores.length;
  }

  getInitials(nombre: string, apellido: string): string {
    return `${nombre[0]}${apellido[0]}`.toUpperCase();
  }

  // VERIFICAR SI HAY ERRORES DE VALIDACIÓN
  verificarErrores(): boolean {
    return Object.keys(this.erroresValidacion).length > 0;
  }

  // VERIFICAR SI CAMPOS ESTÁN VACÍOS
  verificarCamposVacios(): boolean {
    if (!this.asesorEnEdicion) return true;

    return (
      !this.asesorEnEdicion.nombre?.trim() ||
      !this.asesorEnEdicion.apellido?.trim() ||
      !this.asesorEnEdicion.telefono?.trim() ||
      !this.asesorEnEdicion.departamento?.trim() ||
      !this.asesorEnEdicion.municipio?.trim()
    );
  }

  private calcularPosicion(event?: MouseEvent): void {
    if (event && event.target) {
      const button = event.target as HTMLElement;
      const rect = button.getBoundingClientRect();
      const tableWrapper = document.querySelector('.table-wrapper') as HTMLElement;
      
      if (tableWrapper) {
        const tableRect = tableWrapper.getBoundingClientRect();
        this.modalPosition = {
          top: Math.max(0, rect.top - tableRect.top + tableWrapper.scrollTop - 50),
          left: Math.max(0, window.innerWidth / 2 - 350)
        };
      } else {
        this.modalPosition = {
          top: Math.max(0, rect.top - 50),
          left: Math.max(0, rect.left - 350)
        };
      }
    } else {
      this.modalPosition = null;
    }
  }

  // MODAL DETALLE
  openDetail(asesor: Asesor, event?: MouseEvent): void {
    this.selectedAsesor = asesor;
    this.proyectosDetalle = [];
    this.cargandoProyectosDetalle = true;
    this.calcularPosicion(event);
    this.showDetailModal = true;

    import('rxjs').then(({ forkJoin }) => {
      forkJoin({
        proyectosAsignados: this.asesorService.getProyectosAsignados(asesor.id),
        todosProyectos: this.adminService.getAllProyectos(),
        todosClientes: this.adminService.getClientes()
      }).subscribe({
        next: ({ proyectosAsignados, todosProyectos, todosClientes }) => {
          this.proyectosDetalle = proyectosAsignados.map(a => {
            const proyecto = todosProyectos.find(p => p.id === a.proyectoId);
            const clienteId = a.clienteId || (proyecto ? proyecto.ownerId : null);
            const cliente = todosClientes.find(c => Number(c.id) === Number(clienteId));
            
            return {
              ...a,
              proyectoNombre: proyecto ? proyecto.title : `Proyecto #${a.proyectoId}`,
              clienteNombre: cliente ? `${cliente.nombre} ${cliente.apellido}`.trim() : 'Cliente no encontrado',
              clienteTelefono: cliente ? cliente.telefono : 'Sin teléfono'
            };
          });
          this.cargandoProyectosDetalle = false;
        },
        error: (err) => {
          console.error('Error cargando detalles del asesor:', err);
          this.proyectosDetalle = [];
          this.cargandoProyectosDetalle = false;
        }
      });
    });
  }

  closeDetail(): void {
    this.showDetailModal = false;
    this.selectedAsesor = null;
    this.proyectosDetalle = [];
    this.cargandoProyectosDetalle = false;
    this.modalPosition = null;
  }

  // CREAR NUEVO ASESOR
  createNewAsesor(): void {
    this.router.navigate(['/admin/asesores/crear']);
  }

  // EDITAR ASESOR - ABRIR MODAL
  editAsesor(asesor: Asesor, event?: MouseEvent): void {
    this.asesorEnEdicion = { ...asesor, clientes: [...asesor.clientes] };
    this.erroresValidacion = {};
    // Precargar municipios del departamento actual SIN resetear el municipio guardado
    if (asesor.departamento) {
      const dept = this.colombiaData.find(d => d.departamento === asesor.departamento);
      this.municipiosDisponibles = dept ? dept.ciudades : [];
    } else {
      this.municipiosDisponibles = [];
    }
    this.calcularPosicion(event);
    this.showEditModal = true;
  }

  // CERRAR MODAL EDICIÓN
  closeEdit(): void {
    this.showEditModal = false;
    this.asesorEnEdicion = null;
    this.erroresValidacion = {};
    this.modalPosition = null;
  }

  // GUARDAR - MOSTRAR CONFIRMACIÓN
  saveAsesor(): void {
    if (this.validarFormulario()) {
      this.showConfirmModal = true;
    }
  }

  // LIMPIAR ERROR DE CAMPO MIENTRAS ESCRIBE
  limpiarErrorCampo(fieldName: string): void {
    delete this.erroresValidacion[fieldName];
  }

  // VALIDAR FORMULARIO
  validarFormulario(): boolean {
    this.erroresValidacion = {};

    if (!this.asesorEnEdicion) return false;

    const soloLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    const telefonoRegex = /^[0-9]{10}$/;

    // VALIDAR NOMBRE
    if (!this.asesorEnEdicion.nombre || this.asesorEnEdicion.nombre.trim() === '') {
      this.erroresValidacion['nombre'] = 'El nombre es requerido';
    } else if (!soloLetras.test(this.asesorEnEdicion.nombre)) {
      this.erroresValidacion['nombre'] = 'Solo se permiten letras';
    } else if (this.asesorEnEdicion.nombre.trim().length < 2) {
      this.erroresValidacion['nombre'] = 'Mínimo 2 caracteres';
    } else if (this.asesorEnEdicion.nombre.trim().length > 30) {
      this.erroresValidacion['nombre'] = 'Máximo 30 caracteres';
    }

    // VALIDAR APELLIDO
    if (!this.asesorEnEdicion.apellido || this.asesorEnEdicion.apellido.trim() === '') {
      this.erroresValidacion['apellido'] = 'El apellido es requerido';
    } else if (!soloLetras.test(this.asesorEnEdicion.apellido)) {
      this.erroresValidacion['apellido'] = 'Solo se permiten letras';
    } else if (this.asesorEnEdicion.apellido.trim().length < 2) {
      this.erroresValidacion['apellido'] = 'Mínimo 2 caracteres';
    } else if (this.asesorEnEdicion.apellido.trim().length > 30) {
      this.erroresValidacion['apellido'] = 'Máximo 30 caracteres';
    }

    // VALIDAR TELÉFONO
    if (!this.asesorEnEdicion.telefono || this.asesorEnEdicion.telefono.trim() === '') {
      this.erroresValidacion['telefono'] = 'El teléfono es requerido';
    } else if (!telefonoRegex.test(this.asesorEnEdicion.telefono)) {
      this.erroresValidacion['telefono'] = 'El teléfono debe tener exactamente 10 dígitos';
    }

    if (!this.asesorEnEdicion.departamento?.trim()) {
      this.erroresValidacion['departamento'] = 'El departamento es requerido';
    }

   if (!this.asesorEnEdicion.municipio?.trim()) {
      this.erroresValidacion['municipio'] = 'El municipio es requerido';
    }

    return Object.keys(this.erroresValidacion).length === 0;
  }



  // CONFIRMAR GUARDAR
  confirmSave(): void {
    if (!this.asesorEnEdicion) return;

    const dto = {
      nombre: this.asesorEnEdicion.nombre,
      apellido: this.asesorEnEdicion.apellido,
      telefono: this.asesorEnEdicion.telefono,
      departamento: this.asesorEnEdicion.departamento,
      municipio: this.asesorEnEdicion.municipio
    };

    this.asesorService.updateAsesor(this.asesorEnEdicion.id, dto)
      .subscribe({
        next: () => {
          // Actualizar el array local con los nuevos datos sin recargar
          const idx = this.asesores.findIndex(a => a.id === this.asesorEnEdicion!.id);
          if (idx >= 0) {
            this.asesores[idx] = { ...this.asesores[idx], ...this.asesorEnEdicion! };
          }
          this.showConfirmModal = false;
          this.closeEdit();
          this.mostrarFeedback('Asesor actualizado correctamente ✅', 'success');
        },
        error: err => {
          console.error('Error actualizando asesor', err);
          this.showConfirmModal = false;
          this.mostrarFeedback('Error al actualizar el asesor', 'error');
        }
      });
  }

  // CANCELAR CONFIRMACIÓN
  cancelConfirm(): void {
    this.showConfirmModal = false;
  }

  // DESABILITAR ASESOR - ABRE CONFIRMACIÓN
  deleteAsesor(asesor: Asesor, event?: MouseEvent): void {
    this.asesorAEliminar = asesor;
    this.calcularPosicion(event);
    this.showDeleteModal = true;
  }

  // CERRAR MODAL
  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.asesorAEliminar = null;
    this.modalPosition = null;
  }

  // ACTIVAR ASESOR INACTIVO - ABRIR CONFIRMACIÓN
  activateAsesor(asesor: Asesor, event?: MouseEvent): void {
    this.asesorAActivar = asesor;
    this.calcularPosicion(event);
    this.showActivateModal = true;
  }

  // CERRAR MODAL ACTIVACIÓN
  closeActivateModal(): void {
    this.showActivateModal = false;
    this.asesorAActivar = null;
    this.modalPosition = null;
  }

  // CONFIRMAR ACTIVACIÓN DEL ASESOR
  confirmActivate(): void {
    if (!this.asesorAActivar) return;

    const asesorId = this.asesorAActivar.id;

    this.asesorService.cambiarEstadoAsesor(asesorId, true).subscribe({
      next: () => {
        const idx = this.asesores.findIndex(a => a.id === asesorId);
        if (idx >= 0) this.asesores[idx].estado = 'activo';
        this.closeActivateModal();
        this.mostrarFeedback('Asesor habilitado exitosamente ✅', 'success');
      },
      error: err => {
        console.error(err);
        this.mostrarFeedback('Error al habilitar el asesor', 'error');
      }
    });
  }

  // CANCELAR ACTIVACIÓN
  cancelActivate(): void {
    this.closeActivateModal();
  }

  // DESABILITAR ASESOR - TOGGLE A INACTIVO
  disableAsesor(): void {
    if (!this.asesorAEliminar) return;

    const asesorId = this.asesorAEliminar.id;

    this.asesorService.cambiarEstadoAsesor(asesorId, false).subscribe({
      next: () => {
        const idx = this.asesores.findIndex(a => a.id === asesorId);
        if (idx >= 0) this.asesores[idx].estado = 'inactivo';
        this.closeDeleteModal();
        this.mostrarFeedback('Asesor deshabilitado exitosamente 🔒', 'success');
      },
      error: err => {
        console.error(err);
        this.mostrarFeedback('Error al deshabilitar el asesor', 'error');
      }
    });
  }

  // MOSTRAR MENSAJE FEEDBACK
  private mostrarFeedback(mensaje: string, tipo: 'success' | 'error'): void {
    this.feedbackMessage = mensaje;
    this.feedbackType = tipo;
    this.showFeedback = true;
    if (this.feedbackTimeout) clearTimeout(this.feedbackTimeout);
    this.feedbackTimeout = setTimeout(() => this.showFeedback = false, 3500);
  }


  onDepartamentoChange(): void {
    const dept = this.colombiaData.find(
      d => d.departamento === this.asesorEnEdicion?.departamento
    );
    this.municipiosDisponibles = dept ? dept.ciudades : [];
    // Al cambiar departamento manualmente, resetear el municipio
    if (this.asesorEnEdicion) {
      this.asesorEnEdicion.municipio = '';
    }
  }
}
