import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard, clienteGuard } from './core/guards/role.guard';

// Layouts
import { PublicLayoutComponent } from './layout/public-layout/public-layout.component';
import { ClientLayoutComponent } from './layout/client-layout/client-layout.component';

// Públicas
import { HomeComponent } from './features/home/pages/home/home.component';
import { LoginComponent } from './features/auth/pages/login/login.component';
import { RegisterComponent } from './features/auth/pages/register/register.component';

// Cliente
import { ClientDashboardComponent } from './features/dashboard/pages/client/home/client-dashboard.component';
import { MyProjectsComponent } from './features/dashboard/pages/client/my-projects/my-projects.component';
import { ProfileComponent } from './features/dashboard/pages/client/profile/profile.component';
import { HelpClientComponent } from './features/dashboard/pages/client/ayuda/ayuda.component';
import { AdminDashboardComponent } from './features/dashboard/pages/admin/admin-dashboard/admin-dashboard.component';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { HelpAdminComponent } from './features/dashboard/pages/admin/ayuda/ayuda.component';

// Admin
import { AdminUsuariosComponent } from './features/dashboard/pages/admin/admin-usuarios/admin-usuarios.component';
import { AdminCotizacionesComponent } from './features/dashboard/pages/admin/admin-cotizaciones/admin-cotizaciones.component';
import { AdminReportesComponent } from './features/dashboard/pages/admin/admin-reportes/admin-reportes.component';
import { AdminPreciosComponent } from './features/dashboard/pages/admin/admin-precios/admin-precios.component';
import { AdminAsesoresComponent } from './features/dashboard/pages/admin/admin-asesores/admin-asesores.component';
import { CreateAsesorComponent } from './features/dashboard/pages/admin/create-asesor/create-asesor.component';
import { AdminProyectosComponent } from './features/dashboard/pages/admin/admin-proyectos/admin-proyectos.component';
import { AsesorCotizacionesComponent } from './features/dashboard/pages/asesor/asesor-cotizaciones/asesor-cotizaciones.component';
import { AsesorClientesComponent } from './features/dashboard/pages/asesor/asesor-clientes/asesor-clientes.component';
import { AsesorDashboardComponent } from './features/dashboard/pages/asesor/asesor-dashboard/asesor-dashboard.component';
import { AsesorProyectosComponent } from './features/dashboard/pages/asesor/asesor-proyectos/asesor-proyectos.component';
import { AsesorLayoutComponent } from './layout/asesor-layout/asesor-layout.component';
import { HelpAsesorComponent } from './features/dashboard/pages/asesor/ayuda/ayuda.component';
import { Start } from './features/model/pages/start/start';
import { PageWelcome } from './features/model/pages/page-welcome/page-welcome';
export const routes: Routes = [

  //  PÚBLICO (sin login)
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      { path: '', component: HomeComponent }
    ]
  },

  // AUTH
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // 👤 CLIENTE (logueado)
  {
    path: 'client',
    component: ClientLayoutComponent,
    canActivate: [authGuard, clienteGuard],
    children: [
      { path: 'dashboard', component: ClientDashboardComponent },
      { path: 'projects', component: MyProjectsComponent },
      { path: 'profile', component: ProfileComponent },
      { path: 'new-project', component: PageWelcome  },
      { path: 'ayuda', component: HelpClientComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
// { path: 'new-project/start', component: Start, canActivate: [authGuard] },
{ path: 'new-project/start', component: Start },
  {
  path: 'admin',
  component: AdminLayoutComponent,
  canActivate: [authGuard, adminGuard],
  children: [
    { path: 'dashboard', component: AdminDashboardComponent },
    // futuras rutas:
       { path: 'clientes', component: AdminUsuariosComponent },
       { path: 'asesores',  component: AdminAsesoresComponent  },
       { path: 'asesores/crear', component: CreateAsesorComponent },
       { path: 'cotizaciones', component: AdminCotizacionesComponent },
       { path: 'reportes', component: AdminReportesComponent },
       { path: 'precios', component: AdminPreciosComponent },
       { path: 'proyectos', component: AdminProyectosComponent },
       { path: 'ayuda', component: HelpAdminComponent },
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
  ]
},
{
  path: 'asesor',
  component: AsesorLayoutComponent,
  canActivate: [authGuard],
  children: [
    { path: 'dashboard',    component: AsesorDashboardComponent    },
    { path: 'proyectos',    component: AsesorProyectosComponent    },
    { path: 'clientes',     component: AsesorClientesComponent     },
    { path: 'cotizaciones', component: AsesorCotizacionesComponent },
    { path: 'ayuda',        component: HelpAsesorComponent },

    { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
  ]
},
  //  404
  { path: '**', redirectTo: '' }
];
