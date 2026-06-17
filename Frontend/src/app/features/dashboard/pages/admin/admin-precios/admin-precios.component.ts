import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../../../core/services/admin.service';
import { MaterialPrice } from '../../../../../core/models/material.model';

@Component({
  selector: 'app-admin-precios',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-precios.component.html',
  styleUrl: './admin-precios.component.css'
})
export class AdminPreciosComponent implements OnInit {

  showEditModal = false;
  newPrecio: number | null = null;
  precioError = '';
  isLoading = true;
  isSaving = false;
  loadError = '';

  private materialPrice: MaterialPrice | null = null;

  get puedeEditarPrecio(): boolean {
    return !!this.materialPrice?.uuid;
  }

  material = {
    nombre: 'Bloqueplas',
    typeMaterial: '',
    descripcion: '',
    precioUnitario: 0,
    unidad: 'unidad',
    ultimaActualizacion: '—'
  };

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.cargarPrecioDesdeMonolito();
  }

  openEditModal(): void {
    if (!this.materialPrice?.uuid) {
      this.precioError = 'No hay un precio cargado desde el servidor.';
      return;
    }
    this.newPrecio = this.material.precioUnitario;
    this.precioError = '';
    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.precioError = '';
  }

  validateAndSave(): void {
    if (this.isSaving || !this.materialPrice?.uuid) {
      return;
    }

    this.precioError = '';
    const price = this.toNumber(this.newPrecio);

    if (!Number.isFinite(price) || price <= 0) {
      this.precioError = 'El precio debe ser mayor a 0.';
      return;
    }

    if (price > 9999999) {
      this.precioError = 'El precio no puede superar $9,999,999.';
      return;
    }

    this.isSaving = true;

    this.adminService.actualizarPrecio(this.materialPrice.uuid, {
      typeMaterial: this.materialPrice.typeMaterial,
      description: this.materialPrice.description,
      price
    }).subscribe({
      next: (updated) => {
        this.materialPrice = updated;
        this.applyToView(updated);
        this.isSaving = false;
        this.closeEditModal();
      },
      error: (err) => {
        console.error('Error actualizando precio:', err);
        this.precioError = 'No se pudo guardar el precio. Intenta de nuevo.';
        this.isSaving = false;
      }
    });
  }

  /** Trae todos los precios del monolito (GET /api/v1/materials) y elige el de Bloqueplas */
  private cargarPrecioDesdeMonolito(): void {
    this.isLoading = true;
    this.loadError = '';

    this.adminService.getPreciosMateriales().subscribe({
      next: (lista) => {
        const seleccionado = this.seleccionarPrecioBloqueplas(lista || []);
        if (seleccionado) {
          this.materialPrice = seleccionado;
          this.applyToView(seleccionado);
        } else {
          this.loadError =
            'No hay precios en material_price. Crea uno en el monolito (POST /api/v1/materials).';
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error cargando precios:', err);
        this.loadError = 'No se pudieron cargar los precios del servidor.';
        this.isLoading = false;
      }
    });
  }

  /**
   * Prioridad según lo que usa el monolito y nombres habituales en material_price.
   * block-full es del editor 3D (tabla materials), no del catálogo de precios.
   */
  private seleccionarPrecioBloqueplas(lista: MaterialPrice[]): MaterialPrice | undefined {
    if (!lista.length) {
      return undefined;
    }

    const normalizar = (t?: string) => (t || '').trim().toLowerCase();

    const prioridad = [
      'bloqueplas',
      'bloqueplast',
      'bloque-plas',
      'block-full',
      'block',
      'area'
    ];

    for (const tipo of prioridad) {
      const encontrado = lista.find(m => normalizar(m.typeMaterial) === tipo);
      if (encontrado) {
        return encontrado;
      }
    }

    const catalogo = lista.filter(m => !this.esTipoDelEditor3d(m.typeMaterial));
    if (catalogo.length === 1) {
      return catalogo[0];
    }

    if (lista.length === 1) {
      return lista[0];
    }

    return catalogo[0] ?? lista[0];
  }

  private esTipoDelEditor3d(typeMaterial?: string): boolean {
    const t = (typeMaterial || '').toLowerCase();
    return [
      'block-half',
      'column',
      'door',
      'window',
      'floor',
      'floor-slab'
    ].includes(t);
  }

  private applyToView(data: MaterialPrice): void {
    const tipo = data.typeMaterial || '';
    this.material.typeMaterial = tipo;
    this.material.nombre = this.etiquetaMaterial(tipo);
    this.material.descripcion =
      data.description ||
      'Precio unitario configurado en el catálogo del monolito (material_price).';
    this.material.precioUnitario = this.toNumber(data.price);
    this.material.ultimaActualizacion = this.formatFecha(data.updatedAt || data.createdAt);
  }

  private etiquetaMaterial(typeMaterial: string): string {
    const t = typeMaterial.toLowerCase();
    if (t.includes('bloque') || t === 'block-full' || t === 'block') {
      return 'Bloqueplas';
    }
    if (t === 'area') {
      return 'Bloqueplas (precio por área)';
    }
    return typeMaterial || 'Material';
  }

  private toNumber(value: unknown): number {
    if (typeof value === 'number') {
      return Math.round(value);
    }
    const digits = String(value ?? '').replace(/\D/g, '');
    return digits ? Math.round(Number(digits)) : NaN;
  }

  private formatFecha(isoDate?: string): string {
    if (!isoDate) {
      return '—';
    }
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) {
      return '—';
    }
    return date.toLocaleDateString('es-CO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }
}
