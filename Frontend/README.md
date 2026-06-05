# BioHouse Construct - Frontend

Aplicacion Angular 17 para diseno arquitectonico 3D de viviendas modulares con material Bloqueplas. Incluye editor 3D basado en Three.js, sistema de roles (Admin/Asesor/Cliente), cotizaciones automaticas y generacion de reportes.

## Stack tecnologico

- Angular 17 (standalone components)
- Three.js (motor 3D WebGL)
- Auth0 (autenticacion y autorizacion)
- ng2-charts (graficos)
- jsPDF + jspdf-autotable (generacion de PDFs)

## Requisitos

- Node.js 18+
- Angular CLI 17
- Backend corriendo en `http://localhost:8081`

## Instalacion

```bash
npm install
ng serve
```

Navegar a `http://localhost:4200/`.

## Variables de entorno (Auth0)

Configuradas en `src/app/app.config.ts`:
- Domain: `dev-vq65v0hxzkvb44f0.us.auth0.com`
- ClientId: Ver en archivo de configuracion

## Estructura del proyecto

```
src/app/
  core/             # Servicios centrales, guards, interceptors, modelos de datos
    guards/         # authGuard, adminGuard, clienteGuard
    init/           # Inicializadores (APP_INITIALIZER)
    interceptors/   # Interceptor HTTP Auth0
    models/         # Interfaces de datos (Usuario, Proyecto, Cotizacion, Material)
    services/       # AuthService, AdminService, AsesorService, ClienteService, etc.
  features/         # Modulos de funcionalidad
    auth/           # Login, registro, politica de datos
    home/           # Landing page
    dashboard/      # Paneles por rol (Admin, Asesor, Cliente)
    model/          # Editor 3D (model3d, actions-model, DTOs)
  layout/           # Layouts por rol (public, client, admin, asesor)
  services/         # Servicios del motor 3D
  constants/        # Constantes (texturas, modelos 3D)
  assets/           # Modelos GLB, texturas, iconos SVG, datos geograficos
```

## Roles del sistema

| Ruta | Rol | Descripcion |
|------|-----|-------------|
| `/` | Publico | Landing page |
| `/dashboard` | Admin/Asesor/Cliente | Panel segun rol |
| `/new-project` | Cliente | Crear proyecto y editor 3D |
| `/login` | Publico | Redirige a Auth0 |
| `/register` | Usuario | Completar perfil post-registro |

## Arquitectura del motor 3D

Ver [ARCHITECTURE.md](./ARCHITECTURE.md) para documentacion detallada del editor 3D, incluyendo:

- Flujo de datos entre servicios
- Sistema de coordenadas y unidades
- Formato compacto de guardado (WallSegmentDTO, BlockModificationDTO, FloorMetadataDTO)
- Algoritmo de calculo de area (Wall-follower)
- Modos de operacion del editor

## Pruebas

```bash
ng test     # Pruebas unitarias con Karma
```

## Backend

API REST en Spring Boot. Endpoints base: `http://localhost:8081/api/v1/`
