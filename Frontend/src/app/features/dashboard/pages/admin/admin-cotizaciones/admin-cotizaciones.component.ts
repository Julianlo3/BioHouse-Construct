import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PdfService } from '../../../../../core/services/pdf.service';
import { CotizacionService } from '../../../../../core/services/cotizacion.service';
import { AdminService } from '../../../../../core/services/admin.service';
import { Cotizacion } from '../../../../../core/models/cotizacion.model';

interface CotizacionUI {
  id: number;
  cliente: string;
  correo: string;
  proyecto: string;
  totalMateriales: number;
  costoTotal: number;
  fecha: string;
  estado: string;
}

@Component({
  selector: 'app-admin-cotizaciones',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-cotizaciones.component.html',
  styleUrl: './admin-cotizaciones.component.css'
})
export class AdminCotizacionesComponent implements OnInit {

  constructor(
    private pdfService: PdfService,
    private cotizacionService: CotizacionService,
    private adminService: AdminService
  ) { }

  searchTerm = '';
  selectedEstado = '';
  cotizaciones: CotizacionUI[] = [];
  isLoading = true;

  // MODAL DETALLE
  showDetailModal = false;
  selectedCotizacion: CotizacionUI | null = null;

  // MODAL ESTADO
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
    this.cargarCotizaciones();
  }

  cargarCotizaciones(): void {
    this.isLoading = true;
    import('rxjs').then(({ forkJoin }) => {
      forkJoin({
        cotizaciones: this.adminService.getAllCotizaciones(),
        clientes: this.adminService.getClientes(),
        proyectos: this.adminService.getAllProyectos()
      }).subscribe({
        next: ({ cotizaciones, clientes, proyectos }) => {
          this.cotizaciones = cotizaciones.map(c => {
            const clienteObj = clientes.find((user: any) => Number(user.id) === Number(c.usuarioId));
            const proyectoObj = proyectos.find((p: any) => Number(p.id) === Number(c.estructuraId));
            
            return {
              id: c.id,
              cliente: clienteObj ? `${clienteObj.nombre} ${clienteObj.apellido}`.trim() : `Cliente #${c.usuarioId}`,
              correo: clienteObj ? clienteObj.email : 'Sin correo',
              proyecto: proyectoObj ? proyectoObj.title : (Number(c.estructuraId) === 0 ? 'Modelo sin guardar' : `Proyecto #${c.estructuraId}`),
              totalMateriales: c.totalMateriales || 0,
              costoTotal: c.costoTotal,
              fecha: c.fecha,
              estado: c.estado
            };
          });
          this.isLoading = false;
        },
        error: (err: any) => {
          console.error('Error cargando cotizaciones o detalles:', err);
          this.cotizaciones = [];
          this.isLoading = false;
        }
      });
    });
  }

  get filteredCotizaciones(): CotizacionUI[] {
    return this.cotizaciones.filter(c => {
      const matchSearch =
        c.cliente.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        c.proyecto.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        c.correo.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchEstado = this.selectedEstado ? c.estado === this.selectedEstado : true;
      return matchSearch && matchEstado;
    });
  }

  get totalCotizado(): number {
    return this.cotizaciones.reduce((acc, c) => acc + c.costoTotal, 0);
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

  // DETALLE
  openDetail(cotizacion: CotizacionUI, event?: MouseEvent): void {
    this.selectedCotizacion = cotizacion;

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
    this.selectedCotizacion = null;
    this.modalPosition = null;
  }

  // CAMBIAR ESTADO
  openEstadoModal(cotizacion: CotizacionUI, event?: MouseEvent): void {
    this.cotizacionToEdit = cotizacion;
    this.newEstado = cotizacion.estado;
    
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
        error: (err: any) => {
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

  // EXPORTAR A PDF
  exportToPDF(cotizacion: CotizacionUI): void {
    this.pdfService.exportToPDF(cotizacion, 'Cotizacion');
  }
}