import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CotizacionService } from '../../../../../core/services/cotizacion.service';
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
    private route: ActivatedRoute
  ) {}

  searchTerm = '';
  selectedEstado = '';
  cotizaciones: CotizacionUI[] = [];
  isLoading = true;
  proyectoIdFiltro: number | null = null;

  showEstadoModal = false;
  cotizacionToEdit: CotizacionUI | null = null;
  newEstado = '';

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const id = params['proyectoId'];
      this.proyectoIdFiltro = id ? Number(id) : null;
      this.cargarCotizaciones();
    });
  }

  cargarCotizaciones(): void {
    this.isLoading = true;
    this.cotizacionService.getMisCotizaciones().subscribe({
      next: (cotizaciones: Cotizacion[]) => {
        this.cotizaciones = cotizaciones.map(c => ({
          id: c.id,
          estructuraId: c.estructuraId,
          cliente: c.usuarioId ? `Cliente #${c.usuarioId}` : 'Cliente',
          correo: '',
          proyecto: `Proyecto #${c.estructuraId}`,
          costoTotal: c.costoTotal,
          fecha: c.fecha,
          estado: c.estado
        }));
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error cargando cotizaciones:', err);
        this.cotizaciones = [];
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
      case 'Pendiente':      return 'badge-pendiente';
      case 'En contacto':    return 'badge-contacto';
      case 'En negociación': return 'badge-negociacion';
      case 'Cerrado':        return 'badge-cerrado';
      case 'Rechazado':      return 'badge-rechazado';
      default:               return '';
    }
  }

  getInitials(nombre: string): string {
    const parts = nombre.split(' ');
    return parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : nombre[0].toUpperCase();
  }

  openEstadoModal(cot: CotizacionUI): void {
    this.cotizacionToEdit = cot;
    this.newEstado = cot.estado;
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
        },
        error: (err) => {
          console.error('Error al cambiar estado:', err);
          alert('Error al cambiar el estado de la cotización');
        }
      });
    }
  }
}