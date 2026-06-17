import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CotizacionService } from '../../../../../core/services/cotizacion.service';
import { AdminService } from '../../../../../core/services/admin.service';
import { AsesorService } from '../../../../../core/services/asesor.service';
import { AuthService } from '../../../../../core/services/auth.service';
import { Cotizacion } from '../../../../../core/models/cotizacion.model';

interface CotizacionUI {
  id: number;
  estructuraId: number;
  cliente: string;
  correo: string;
  proyecto: string;
  costoTotal: number;
  fecha: string;
  estado: string;
}

@Component({
  selector: 'app-asesor-cotizaciones',
  imports: [CommonModule, FormsModule],
  templateUrl: './asesor-cotizaciones.component.html',
  styleUrl: './asesor-cotizaciones.component.css'
})
export class AsesorCotizacionesComponent implements OnInit {

  constructor(
    private cotizacionService: CotizacionService,
    private adminService: AdminService,
    private asesorService: AsesorService,
    private authService: AuthService,
    private route: ActivatedRoute
  ) { }

  searchTerm = '';
  selectedEstado = '';
  cotizaciones: CotizacionUI[] = [];
  isLoading = true;
  proyectoIdFiltro: number | null = null;
  proyectosAsignados: Set<number> = new Set(); // IDs de proyectos asignados al asesor

  showEstadoModal = false;
  cotizacionToEdit: CotizacionUI | null = null;
  newEstado = '';
  modalPosition: { top: number; left: number } | null = null;

  // FEEDBACK
  showFeedback = false;
  feedbackMessage = '';
  feedbackType: 'success' | 'error' = 'success';
  private feedbackTimeout?: ReturnType<typeof setTimeout>;

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const id = params['proyectoId'];
      this.proyectoIdFiltro = id ? Number(id) : null;
      this.cargarCotizaciones();
    });
  }

  cargarCotizaciones(): void {
    this.isLoading = true;
    const user = this.authService.getUser();
    if (!user?.id) {
      this.isLoading = false;
      return;
    }

    // Obtener proyectos asignados al asesor
    this.asesorService.getProyectosAsignados(user.id).subscribe({
      next: (proyectosAsignados) => {
        // Guardar los IDs de proyectos asignados
        this.proyectosAsignados = new Set(proyectosAsignados.map(p => p.proyectoId));

        // Cargar cotizaciones y filtrar por proyectos asignados
        import('rxjs').then(({ forkJoin }) => {
          forkJoin({
            cotizaciones: this.cotizacionService.getMisCotizaciones(),
            clientes: this.adminService.getClientes(),
            proyectos: this.adminService.getAllProyectos()
          }).subscribe({
            next: ({ cotizaciones, clientes, proyectos }) => {
              // Filtrar solo las cotizaciones de proyectos asignados al asesor
              this.cotizaciones = cotizaciones
                .filter(c => this.proyectosAsignados.has(c.estructuraId))
                .map(c => {
                  const clienteObj = clientes.find((user: any) => Number(user.id) === Number(c.usuarioId));
                  const proyectoObj = proyectos.find((p: any) => Number(p.id) === Number(c.estructuraId));
                  return {
                    id: c.id,
                    estructuraId: c.estructuraId,
                    cliente: clienteObj ? `${clienteObj.nombre} ${clienteObj.apellido}`.trim() : `Cliente #${c.usuarioId}`,
                    correo: clienteObj ? clienteObj.email : '',
                    proyecto: proyectoObj ? proyectoObj.title : (Number(c.estructuraId) === 0 ? 'Modelo sin guardar' : `Proyecto #${c.estructuraId}`),
                    costoTotal: c.costoTotal,
                    fecha: c.fecha,
                    estado: c.estado
                  };
                });
              this.isLoading = false;
            },
            error: (err) => {
              console.error('Error cargando cotizaciones:', err);
              this.cotizaciones = [];
              this.isLoading = false;
            }
          });
        });
      },
      error: (err) => {
        console.error('Error cargando proyectos asignados:', err);
        this.isLoading = false;
      }
    });
  }

  get filteredCotizaciones(): CotizacionUI[] {
    return this.cotizaciones.filter(c => {
      const matchProyecto = this.proyectoIdFiltro
        ? c.estructuraId === this.proyectoIdFiltro
        : true;
      const matchSearch =
        c.cliente.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        c.proyecto.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchEstado = this.selectedEstado ? c.estado === this.selectedEstado : true;
      return matchProyecto && matchSearch && matchEstado;
    });
  }

  getBadgeClass(estado: string): string {
    switch (estado) {
      case 'Pendiente': return 'badge-pendiente';
      case 'En contacto': return 'badge-contacto';
      case 'En negociación': return 'badge-negociacion';
      case 'Cerrado': return 'badge-cerrado';
      case 'Rechazado': return 'badge-rechazado';
      default: return '';
    }
  }

  getInitials(nombre: string): string {
    const parts = nombre.split(' ');
    return parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : nombre[0].toUpperCase();
  }

  openEstadoModal(cot: CotizacionUI, event?: MouseEvent): void {
    this.cotizacionToEdit = cot;
    this.newEstado = cot.estado;
    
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
    this.cotizacionToEdit = null;
    this.newEstado = '';
  }

  saveEstado(): void {
    if (this.cotizacionToEdit) {
      this.cotizacionService.cambiarEstado(this.cotizacionToEdit.id, this.newEstado).subscribe({
        next: () => {
          this.cotizacionToEdit!.estado = this.newEstado;
          this.closeEstadoModal();
          this.mostrarFeedback('Estado actualizado correctamente', 'success');
        },
        error: (err) => {
          console.error('Error al cambiar estado:', err);
          this.mostrarFeedback('Error al cambiar el estado de la cotización', 'error');
        }
      });
    }
  }

  private mostrarFeedback(mensaje: string, tipo: 'success' | 'error'): void {
    this.feedbackMessage = mensaje;
    this.feedbackType = tipo;
    this.showFeedback = true;

    if (this.feedbackTimeout) {
      clearTimeout(this.feedbackTimeout);
    }

    this.feedbackTimeout = setTimeout(() => {
      this.showFeedback = false;
    }, 3000);
  }
}