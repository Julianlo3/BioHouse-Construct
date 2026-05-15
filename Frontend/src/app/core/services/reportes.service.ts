import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

export interface CotizacionMock {
  id: number;
  cliente: string;
  proyecto: string;
  costoTotal: number;
  estado: string;
}

export interface ClienteMock {
  id: number;
  nombre: string;
  departamento: string;
  proyectos: number;
  estado: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReportesService {

  // Mock Data basada en los componentes actuales
  private cotizaciones: CotizacionMock[] = [
    { id: 1, cliente: 'Juan Pérez', proyecto: 'Residencia Minimalista', costoTotal: 95000, estado: 'Cerrado' },
    { id: 2, cliente: 'Ana Martínez', proyecto: 'Casa Eco-Moderna', costoTotal: 125000, estado: 'En negociación' },
    { id: 3, cliente: 'María López', proyecto: 'Casa Familiar', costoTotal: 75000, estado: 'Cerrado' },
    { id: 4, cliente: 'Carlos Ruiz', proyecto: 'Casa de Campo', costoTotal: 130000, estado: 'Pendiente' },
    { id: 5, cliente: 'Luis Gómez', proyecto: 'Casa Moderna', costoTotal: 58000, estado: 'En contacto' },
    { id: 6, cliente: 'Sofia Torres', proyecto: 'Residencia Campestre', costoTotal: 110000, estado: 'Rechazado' },
    // Agregamos algunos más para dar volumen a las gráficas
    { id: 7, cliente: 'Pedro Perez', proyecto: 'Residencia Minimalista', costoTotal: 98000, estado: 'En negociación' },
    { id: 8, cliente: 'Lucia Gomez', proyecto: 'Casa Eco-Moderna', costoTotal: 120000, estado: 'Cerrado' },
    { id: 9, cliente: 'Martha Rojas', proyecto: 'Casa Familiar', costoTotal: 78000, estado: 'Pendiente' },
  ];

  private clientes: ClienteMock[] = [
    { id: 1, nombre: 'Juan Pérez', departamento: 'Valle del Cauca', proyectos: 3, estado: 'Activo' },
    { id: 2, nombre: 'María López', departamento: 'Antioquia', proyectos: 1, estado: 'Activo' },
    { id: 3, nombre: 'Carlos Ruiz', departamento: 'Bogotá D.C.', proyectos: 2, estado: 'Inactivo' },
    { id: 4, nombre: 'Ana Martínez', departamento: 'Valle del Cauca', proyectos: 4, estado: 'Activo' },
    { id: 5, nombre: 'Luis Gómez', departamento: 'Cundinamarca', proyectos: 1, estado: 'Inactivo' },
    { id: 6, nombre: 'Sofia Torres', departamento: 'Atlántico', proyectos: 2, estado: 'Activo' },
    { id: 7, nombre: 'Pedro Perez', departamento: 'Antioquia', proyectos: 1, estado: 'Activo' },
    { id: 8, nombre: 'Lucia Gomez', departamento: 'Bogotá D.C.', proyectos: 3, estado: 'Activo' },
    { id: 9, nombre: 'Martha Rojas', departamento: 'Valle del Cauca', proyectos: 1, estado: 'Activo' },
  ];

  constructor() { }

  // 1. Embudo de Ventas (Cotizaciones por Estado)
  getVentasPorEstado(): Observable<{labels: string[], data: number[], revenue: number[]}> {
    const estados = ['Pendiente', 'En contacto', 'En negociación', 'Cerrado', 'Rechazado'];
    const counts = estados.map(estado => this.cotizaciones.filter(c => c.estado === estado).length);
    const revenues = estados.map(estado => {
      return this.cotizaciones.filter(c => c.estado === estado).reduce((sum, current) => sum + current.costoTotal, 0);
    });

    return of({ labels: estados, data: counts, revenue: revenues }).pipe(delay(500)); // Simulando red
  }

  // 2. Proyectos Más Populares y Rentables
  getProyectosPopulares(): Observable<{labels: string[], data: number[], revenue: number[]}> {
    const proyectosMap = new Map<string, {count: number, revenue: number}>();
    
    this.cotizaciones.forEach(c => {
      if(c.estado !== 'Rechazado') { // Solo contamos los no rechazados para popularidad/ventas
        if (!proyectosMap.has(c.proyecto)) {
          proyectosMap.set(c.proyecto, {count: 0, revenue: 0});
        }
        const current = proyectosMap.get(c.proyecto)!;
        current.count += 1;
        current.revenue += c.costoTotal;
      }
    });

    const labels = Array.from(proyectosMap.keys());
    const data = labels.map(l => proyectosMap.get(l)!.count);
    const revenue = labels.map(l => proyectosMap.get(l)!.revenue);

    return of({ labels, data, revenue }).pipe(delay(500));
  }

  // 3. Distribución Geográfica de Clientes
  getDistribucionGeografica(): Observable<{labels: string[], data: number[]}> {
    const deptoMap = new Map<string, number>();
    
    this.clientes.forEach(c => {
      const count = deptoMap.get(c.departamento) || 0;
      deptoMap.set(c.departamento, count + 1);
    });

    return of({ 
      labels: Array.from(deptoMap.keys()), 
      data: Array.from(deptoMap.values()) 
    }).pipe(delay(500));
  }

  // 4. Engagement (Actividad)
  getEngagementClientes(): Observable<{activos: number, inactivos: number, totalProyectos: number}> {
    const activos = this.clientes.filter(c => c.estado === 'Activo').length;
    const inactivos = this.clientes.filter(c => c.estado === 'Inactivo').length;
    const totalProyectos = this.clientes.reduce((sum, c) => sum + c.proyectos, 0);

    return of({ activos, inactivos, totalProyectos }).pipe(delay(500));
  }
}
