import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import {AdminService} from "../../core/services/admin.service";
import {Usuario} from "../../core/models/usuario.model";

@Component({
  selector: 'app-admin-header',
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-header.component.html',
  styleUrls: ['./admin-header.component.css']
})
export class AdminHeaderComponent {

  admin: Usuario | null = null;

  constructor(
    private router: Router,
    private authService: AuthService,
    private adminService: AdminService
  ) {}

  menuOpen = false;
  showLogoutModal = false;

  ngOnInit(): void {
    const usuarioActual = this.authService.getUser();

    if (!usuarioActual?.id) {
      console.error('❌ No hay usuario logueado');
      return;
    }

    this.adminService.getPerfil(usuarioActual.id).subscribe({
      next: (admin) => {
        this.admin = admin;
      },
      error: (err) => console.error('❌ Error cargando perfil:', err)
    });
  }


  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  openLogoutModal(): void {
    this.menuOpen = false;
    this.showLogoutModal = true;
  }

  cancelLogout(): void {
    this.showLogoutModal = false;
  }

  confirmLogout(): void {
    this.showLogoutModal = false;
    this.authService.logout();
  }
}
