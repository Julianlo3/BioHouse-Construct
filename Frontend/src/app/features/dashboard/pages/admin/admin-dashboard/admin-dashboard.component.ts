import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Usuario } from '../../../../../core/models/usuario.model';
import { AdminService } from '../../../../../core/services/admin.service';
import { Router } from '@angular/router';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  imports: [CommonModule, DatePipe , RouterModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {

  today = new Date();
  recentClients: Usuario[] = [];

  stats = [
    { icon: '👥', label: 'Clientes registrados', value: 0,       sub: 'Exitosamente',               color: 'stat-green'  },
    { icon: '📁', label: 'Proyectos activos',     value: 18,      sub: '6 completados',  color: 'stat-blue'   },
    { icon: '📄', label: 'Cotizaciones generadas',value: 41,      sub: '+8 esta semana', color: 'stat-yellow' },
    { icon: '💲', label: 'Valor total cotizado',  value: '$4.2M', sub: 'COP estimado',   color: 'stat-purple' }
  ];

  // Quemado hasta que exista endpoint de cotizaciones
  recentQuotations = [
    { cliente: 'Juan Pérez',   proyecto: 'Residencia Minimalista', valor: '$95,000',  estado: 'Completado' },
    { cliente: 'Ana Martínez', proyecto: 'Casa Eco-Moderna',       valor: '$125,000', estado: 'En proceso' },
    { cliente: 'María López',  proyecto: 'Casa Familiar',          valor: '$75,000',  estado: 'Completado' },
    { cliente: 'Carlos Ruiz',  proyecto: 'Casa de Campo',          valor: '$130,000', estado: 'Pendiente'  },
  ];


  constructor(private adminService: AdminService,
    private router: Router
  ) {}

ngOnInit(): void {
  this.adminService.getClientes().subscribe({
    next: (clientes) => {
      this.stats[0].value = clientes.length;

      this.recentClients = [...clientes]
        .sort((a, b) =>
          new Date(b.fechaRegistro).getTime() -
          new Date(a.fechaRegistro).getTime()
        )
        .slice(0, 5);
    },
    error: (err) => console.error('❌ Error cargando clientes:', err)
  });
}

  getInitials(nombre: string, apellido: string): string {
    return `${nombre[0]}${apellido[0]}`.toUpperCase();
  }

  // Para clientes — recibe boolean
  getEstadoBadge(estado: boolean): string {
    return estado ? 'badge-activo' : 'badge-inactivo';
  }

  // Para cotizaciones quemadas — recibe string
  getCotizacionBadge(estado: string): string {
    switch (estado) {
      case 'Completado': return 'badge-completado';
      case 'En proceso': return 'badge-proceso';
      case 'Pendiente':  return 'badge-pendiente';
      default:           return '';
    }
  }
}
