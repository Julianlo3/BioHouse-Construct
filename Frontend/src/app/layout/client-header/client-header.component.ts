import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import {ClienteService} from "../../core/services/cliente.service";
import { Usuario } from '../../core/models/usuario.model';

@Component({
  selector: 'app-client-header',
  imports: [CommonModule],
  templateUrl: './client-header.component.html',
  styleUrl: './client-header.component.css',
})
export class ClientHeaderComponent {
  menuOpen = false;
  showLogoutModal = false;
  user: Usuario | null = null;

  constructor(private router: Router,
    private clienteService: ClienteService,
    private authService: AuthService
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
      },
      error: (err) => console.error('❌ Error cargando perfil:', err)
    });
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  // 🔥 NUEVO: abrir modal
  openLogoutModal() {
    this.menuOpen = false; // cierra dropdown
    this.showLogoutModal = true;
  }

  cancelLogout() {
    this.showLogoutModal = false;
  }

  confirmLogout() {
    this.showLogoutModal = false;
    this.authService.logout();
  }

  goToHome() {
    this.router.navigate(['/']);
  }

  goToDesigner() {
    this.router.navigate(['client/new-project']);
  }

  goToProjects() {
    this.router.navigate(['client/projects']);
  }

  goToProfile() {
    this.router.navigate(['/client/profile']);
  }
  goToDashboard() {
    this.router.navigate(['/client/dashboard']);
  }
  goToHelp() {
    this.router.navigate(['/client/ayuda']);
    this.menuOpen = false;
  }
}
