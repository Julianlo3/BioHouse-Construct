**Este repositorio ya no recibe actualizaciones ni soporte técnico. El código permanece disponible únicamente como referencia y en modo de solo lectura.**

[![Estado](https://img.shields.io/badge/Estado-Archivado-B45309?style=for-the-badge)](https://github.com/Julianlo3/BioHouse-Construct)

<div align="center">

# Proyecto 
# BioHouse Construct



**Plataforma Web Interactiva de Configuración 3D y Cotización Estructural para el Sistema Modular Bloqueplas**

[![Angular](https://img.shields.io/badge/Angular-21.2-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-0.183-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Java](https://img.shields.io/badge/Java-17-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.5_%7C_4.0-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Spring Cloud Gateway](https://img.shields.io/badge/Spring_Cloud_Gateway-2025.0-6DB33F?style=for-the-badge&logo=spring&logoColor=white)](https://spring.io/projects/spring-cloud-gateway)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Auth0](https://img.shields.io/badge/Auth0-OAuth_2.0_%2F_OIDC-EB5424?style=for-the-badge&logo=auth0&logoColor=white)](https://auth0.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

</div>

---

## Contexto y Problema

En el sector de la construcción modular, las etapas de diseño preliminar y cotización suelen depender de flujos manuales lentos y propensos a errores. En el caso específico de **BioHouse** —empresa que construye viviendas con el sistema constructivo modular **Bloqueplas**— el proceso tradicional opera de forma completamente manual:

1. El cliente explica su idea de vivienda al diseñador.
2. El diseñador realiza un bosquejo preliminar a **papel y lápiz**.
3. El diseño se transcribe posteriormente a **AutoCAD** en vistas bidimensionales.
4. La estimación de bloques, vigas/columnas, área construida y presupuesto se calcula manualmente.

Este flujo genera cuatro fricciones críticas en el negocio:

- **Brecha de comprensión visual:** las representaciones 2D dificultan que el cliente dimensione la distribución real y el volumen de su proyecto antes de cotizar.
- **Errores en el cómputo de materiales:** el cálculo manual de bloques completos, medios bloques, columnas y metros cuadrados introduce inconsistencias entre lo diseñado y lo cotizado.
- **Cuello de botella comercial:** cada iteración sobre el diseño retrasa la entrega de la cotización y satura al equipo técnico.
- **Falta de trazabilidad:** ausencia de un entorno unificado donde clientes, asesores comerciales y administradores den seguimiento al estado de cada proyecto.

### Cómo lo resuelve BioHouse Construct

| Dimensión | Proceso tradicional (BioHouse) | Con BioHouse Construct |
| :--- | :--- | :--- |
| **Diseño preliminar** | Bosquejo en papel y paso manual a AutoCAD (2D) | Configuración guiada en **3D interactivo** directo en el navegador bajo reglas del sistema Bloqueplas |
| **Estimación de materiales** | Conteo manual de piezas y metros cuadrados | Cálculo geométrico automático de **m²**, **bloques**, **medios bloques**, **columnas/vigas** y presupuesto |
| **Experiencia comercial** | Iteraciones lentas y desconectadas | El cliente diseña, guarda y solicita cotización; el asesor hace seguimiento y actualiza estados |
| **Control de precios y gestión** | Hojas aisladas sin roles ni métricas | Panel administrativo centralizado con actualización dinámica de precios, reportes gráficos y exportación en PDF |

---

## Capacidades Principales

### 1. Motor de Configuración 3D Paramétrico (Bloqueplas)

El núcleo del sistema es un editor arquitectónico web construido sobre **Three.js (WebGL)** que embebe las restricciones geométricas reales del sistema constructivo Bloqueplas:

- **Escala y dimensiones reales:** `1 unidad del motor = 0.25 m` reales. Soporta **bloques completos** (`0.75 m` / `3.0 u`), **medios bloques** (`0.375 m` / `1.5 u`) y espesor de muro de `0.4 u`.
- **Construcción multinivel (hasta 5 pisos):** elevación automática de muros de **16 hiladas** (`~2.6 m` / `10.4 u` por entrepiso), gestión de losas y control independiente de visibilidad/opacidad por piso.
- **Reglas estructurales automáticas:** límite de **6 bloques consecutivos** por segmento recto e inserción automática de **columnas estructurales** cada 6 bloques, junto con visualización automática de vigas.
- **Puertas y ventanas interactivas:** colocación guiada sobre muros (`W/A/S/D` para desplazar, `Q` para rotar, `L` para confirmar, `ESC` para cancelar) con descuento automático de bloques superpuestos y restauración al eliminar (`D` o clic derecho).
- **Cálculo geométrico de área (algoritmo Wall-Follower):** construye un grafo de esquinas/muros, recorre el perímetro exterior con la regla de la mano derecha, calcula el área con `THREE.ShapeUtils.area()` y aplica descuento por espesor de pared (*inset*) para obtener los metros cuadrados útiles.
- **Persistencia en formato compacto:** en lugar de serializar mallas 3D completas en base de datos, el motor extrae y reconstruye la escena mediante tres estructuras compactas: `WallSegmentDTO` (segmentos colineales), `BlockModificationDTO` (bloques añadidos/eliminados) y `FloorMetadataDTO` (metadatos y área por piso).
- **Entorno PBR y Onboarding interactivo:** modelos `.glb`, texturas PBR de concreto, acero corrugado y terreno, iluminación ambiental con skybox HDR (`quarry_04_puresky_1k.hdr`) y tutorial paso a paso integrado con **Driver.js**.

### 2. Cotización Automatizada y Reportes

- Cálculo automático del costo estimado en función de los **metros cuadrados construidos**, cantidad de **bloques** y **vigas/columnas**, tomando precios configurables en tiempo real desde base de datos.
- Visualización de métricas y analítica en dashboards mediante **Chart.js (`ng2-charts`)**.
- Exportación de cotizaciones y reportes estructurados en **PDF** mediante **jsPDF + jspdf-autotable**.

### 3. Gestión de Usuarios y Control de Acceso por Roles (RBAC)

La plataforma implementa seguridad transversal con **Auth0 (OAuth 2.0 / OIDC)** y divide la experiencia en 4 roles con vistas y permisos diferenciados:

| Rol | Rutas principales | Responsabilidades y alcances |
| :--- | :--- | :--- |
| **Cliente no registrado** | `/`, `/login`, `/register` | Explora la landing informativa y políticas; requiere registro para acceder al configurador 3D y cotizar. |
| **Cliente registrado** | `/client/*`, `/new-project/start` | Crea, edita y guarda configuraciones 3D, genera cotizaciones, consulta sus proyectos, perfil y ayuda. |
| **Asesor comercial** | `/asesor/*` | Consulta clientes y proyectos asignados, contacta al cliente (correo/teléfono), da seguimiento y actualiza estados de cotización/proyecto. |
| **Administrador** | `/admin/*` | Crea, habilita/deshabilita asesores comerciales, asigna clientes/proyectos, actualiza precios de materiales, supervisa cotizaciones y consulta reportes globales. |

### 4. Límites Explícitos del Alcance

BioHouse Construct está diseñado como una herramienta de **pre-diseño modular y cotización comercial**. Expresamente **no contempla**:

- Simulación estructural avanzada ni análisis por elementos finitos.
- Validaciones normativas de ingeniería civil o licenciamiento arquitectónico.
- Modelado arquitectónico libre de propósito general (tipo AutoCAD / Revit).
- Integraciones con ERP externos, facturación electrónica o pasarelas de pago.

---

## Arquitectura del Sistema

El proyecto evolucionó de un monolito inicial hacia una **arquitectura híbrida distribuida**. La decisión responde a un criterio técnico concreto: desacoplar la lógica comercial y administrativa de usuarios/asesores (ligera e independiente) del núcleo técnico de modelado 3D y cotización (alta cohesión entre geometrías compactas, cálculo de materiales Bloqueplas y reportes), evitando que la carga del motor técnico afecte la operación comercial.

```mermaid
flowchart TB
    User["Navegador Web<br/>(Cliente / Asesor / Admin)"]
    Auth0["Auth0<br/>OAuth 2.0 / OIDC / JWT"]

    subgraph Docker["Red Docker (biohouse-network)"]
        FE["Frontend Container (:4200 -> 80)<br/>Angular 21 Standalone + Three.js + Nginx"]
        GW["API Gateway (.proxy :8081)<br/>Spring Cloud Gateway WebFlux<br/>JWT Validation + GlobalIdentityFilter"]

        MU["microUsuarios (:5000)<br/>Spring Boot 3.5 | Capas + Facade<br/>/api/v1/usuarios/**"]
        MA["microAsesores (:5001)<br/>Spring Boot 4.0 | Capas + Facade<br/>/api/v1/asesores/**"]
        MO["monolito (:5002)<br/>Spring Boot 3.5 | Arquitectura Hexagonal<br/>/api/v1/models, /proyectos, /cotizaciones,<br/>/materials, /reportes"]
    end

    DB1[("PostgreSQL (Neon)<br/>DB Usuarios")]
    DB2[("PostgreSQL (Neon)<br/>DB Asesores")]
    DB3[("PostgreSQL (Neon)<br/>DB Monolito 3D")]

    User <-->|"Autenticación OAuth2"| Auth0
    User -->|"HTTP / SPA + Bearer JWT"| FE
    FE -->|"Proxy /api -> proxy:8081"| GW
    GW -.->|"Validación JWKS"| Auth0

    GW --> MU
    GW --> MA
    GW --> MO
    MA -->|"WebClient (WebFlux)"| MU

    MU --> DB1
    MA --> DB2
    MO --> DB3
```

### Detalle de Servicios

| Servicio | Carpeta | Puerto | Patrón Interno | Rutas expuestas vía Gateway |
| :--- | :--- | :---: | :--- | :--- |
| **Frontend + Nginx** | `Frontend/` | `4200` (`80` interno) | Angular Standalone + Event Bus RxJS + Servicios de Motor 3D | `/` (SPA) y proxy `/api` |
| **API Gateway** | `BioHouseBack/.proxy/` | `8081` | Spring Cloud Gateway Reactivo (WebFlux) + OAuth2 Resource Server | Punto único de entrada `/api/v1/**` |
| **Microservicio Usuarios** | `BioHouseBack/microusuarios/` | `5000` | Arquitectura en capas con fachada (`fachadaServices`) | `/api/v1/usuarios/**` |
| **Microservicio Asesores** | `BioHouseBack/microasesores/` | `5001` | Arquitectura en capas con fachada + cliente reactivo `WebClient` | `/api/v1/asesores/**` |
| **Monolito Técnico 3D** | `BioHouseBack/monolito/` | `5002` | **Arquitectura Hexagonal** (`domain`, `aplication/ports`, `infraestructure`) | `/api/v1/models/**`, `/api/v1/proyectos/**`, `/api/v1/cotizaciones/**`, `/api/v1/materials/**`, `/api/v1/reportes/**` |

---

## Stack Tecnológico

### Frontend & Motor Gráfico 3D
| Tecnología | Versión | Rol en el proyecto |
| :--- | :--- | :--- |
| **Angular** | `21.2.5` | Framework principal con *Standalone Components*, guards por rol (`authGuard`, `adminGuard`, `clienteGuard`) e interceptores HTTP |
| **TypeScript** | `5.9.3` | Tipado estricto de modelos de dominio (`Proyecto`, `Cotizacion`, `WallSegmentDTO`, `BlockModificationDTO`) |
| **Three.js** | `0.183.2` | Motor WebGL 3D: carga de modelos `.glb`, materiales PBR, skybox HDR, raycasting, cámara orbital y geometría de muros |
| **RxJS** | `7.8.0` | Bus reactivo de eventos entre la toolbar de acciones y el motor 3D (`CubeSelectionService`, `FloorManagerService`) |
| **Tailwind CSS + CSS** | `3.4.19` | Sistema de utilidades responsive para dashboards + animaciones CSS personalizadas |
| **@auth0/auth0-angular** | `2.8.1` | Flujo de login/registro OAuth 2.0 y adjuntado automático de tokens JWT en peticiones HTTP |
| **Chart.js & ng2-charts** | `4.5.1` / `10.0.0` | Gráficas estadísticas en paneles de administración y reportes |
| **jsPDF & jspdf-autotable** | `4.2.1` / `5.0.7` | Generación descargable de cotizaciones y reportes en formato PDF |
| **Driver.js** | `1.4.0` | Tutorial guiado interactivo dentro del editor 3D |
| **Nginx** | Alpine | Servidor de producción SPA y reverse proxy hacia el API Gateway |

### Backend, Seguridad y Persistencia
| Tecnología | Versión | Rol en el proyecto |
| :--- | :--- | :--- |
| **Java** | `17` | Lenguaje base de todos los servicios backend |
| **Spring Boot** | `3.5.13` / `4.0.6` | Framework de los microservicios (`microUsuarios`, `microAsesores`), monolito 3D y gateway |
| **Spring Cloud Gateway** | `2025.0.0` | Enrutamiento centralizado reactivo (WebFlux), propagación de identidad y validación de permisos JWT |
| **Spring Security + OAuth2** | Resource Server | Validación de tokens JWT emitidos por Auth0 (`issuer-uri`, `jwks-uri`, `audience`) |
| **Spring Data JPA / Hibernate** | — | Persistencia relacional, pool **HikariCP** y mapeo ORM con carga perezosa optimizada |
| **PostgreSQL (Neon)** | — | Base de datos relacional separada por dominio (usuarios, asesores, modelos 3D/precios/cotizaciones) |
| **MapStruct & Lombok** | `1.6.3` | Mapeo eficiente entre entidades JPA, modelos de dominio y DTOs en el monolito hexagonal |
| **Docker & Docker Compose** | — | Contenerización de los 5 servicios sobre la red aislada `biohouse-network` |
| **Karma/Jasmine & JUnit/H2** | — | Pruebas unitarias y de integración en frontend y backend |

---

## Estructura del Repositorio

```text
BioHouse-Construct/
├── Frontend/                             # Aplicación Web Angular 21 + Motor 3D Three.js
│   ├── public/
│   │   ├── models/                       # Modelos 3D .glb de bloques Bloqueplas
│   │   └── textures/                     # Texturas PBR (concreto, columnas, pasto, skybox HDR)
│   ├── src/app/
│   │   ├── core/                         # Guards (auth/rol), interceptors Auth0, modelos y servicios API
│   │   ├── features/
│   │   │   ├── auth/                     # Login, registro y políticas de datos/términos
│   │   │   ├── home/                     # Landing pública
│   │   │   ├── dashboard/                # Paneles diferenciados: admin/, asesor/ y client/
│   │   │   └── model/                    # Editor 3D (model3d, actions-model, page-welcome, DTOs)
│   │   ├── layout/                       # Layouts y headers por rol (public, client, asesor, admin)
│   │   └── services/                     # Núcleo 3D (scene, block-builder, selection, decoration, floor-manager, etc.)
│   ├── ARCHITECTURE.md                   # Documentación técnica profunda del motor 3D
│   ├── Dockerfile & nginx.conf           # Empaquetado productivo y reverse proxy /api
│   └── proxy.conf.json                   # Proxy local para ng serve -> localhost:8081
│
└── BioHouseBack/                         # Ecosistema Backend Distribuido
    ├── docker-compose.yml                # Orquestación completa (frontend + proxy + 3 servicios backend)
    ├── .proxy/                           # API Gateway (Spring Cloud Gateway WebFlux :8081)
    ├── microusuarios/                    # Microservicio de gestión de clientes/usuarios (:5000)
    ├── microasesores/                    # Microservicio de asesores y asignaciones (:5001)
    └── monolito/                         # Núcleo técnico 3D, materiales, precios, cotizaciones y reportes (:5002)
        ├── src/main/java/co/biohouse/monolit/
        │   ├── domain/                   # Modelos y servicios de dominio (Hexagonal)
        │   ├── aplication/ports/         # Puertos de entrada (In) y salida (Out)
        │   └── infraestructure/          # Adaptadores REST, persistencia JPA y mappers MapStruct
        └── PERSISTENCIA_JPA.md           # Documentación del modelo relacional y persistencia JPA
```

> **Documentación técnica complementaria en el repositorio:**
> - Arquitectura interna del motor 3D, algoritmos y DTOs compactos: [`Frontend/ARCHITECTURE.md`](./Frontend/ARCHITECTURE.md)
> - Modelo de persistencia JPA del núcleo técnico: [`BioHouseBack/monolito/PERSISTENCIA_JPA.md`](./BioHouseBack/monolito/PERSISTENCIA_JPA.md)

---

## Instalación y Ejecución

### Prerrequisitos

- **Con Docker (recomendado):** Docker y Docker Compose v2+.
- **Desarrollo local manual:** Node.js 18+, Angular CLI 21, Java 17 (JDK), Maven (o el wrapper `./mvnw` incluido) e instancias de PostgreSQL accesibles.
- Una aplicación y API configuradas en **Auth0**.

### 1. Configurar variables de entorno

Cree un archivo `.env` dentro de `BioHouseBack/` con las siguientes variables (reemplazando los valores de ejemplo por los de su entorno):

```env
# Bases de datos PostgreSQL (local o Neon)
USUARIOS_DB_URL=jdbc:postgresql://<host>:5432/<db_usuarios>
ASESORES_DB_URL=jdbc:postgresql://<host>:5432/<db_asesores>
MONOLITO_DB_URL=jdbc:postgresql://<host>:5432/<db_monolito>
DB_USER=<usuario_postgres>
DB_PASSWORD=<password_postgres>

# Seguridad Auth0 (OAuth 2.0 / JWT)
AUTH0_ISSUER_URI=https://<tu-tenant>.auth0.com/
AUTH0_JWKS_URI=https://<tu-tenant>.auth0.com/.well-known/jwks.json
AUTH0_AUDIENCE=<tu-api-audience>

# URLs internas para el API Gateway (usar nombres de contenedor en Docker)
USUARIOS_URL=http://microusuarios:5000
ASESORES_URL=http://microasesores:5001
MONOLITO_URL=http://monolito:5002
```

### 2. Ejecutar toda la plataforma con Docker Compose

Desde la carpeta `BioHouseBack/`:

```bash
cd BioHouseBack
docker compose up --build
```

Una vez levantados los contenedores:
- **Aplicación Web (Frontend):** `http://localhost:4200`
- **API Gateway:** `http://localhost:8081`

### 3. Ejecutar en modo desarrollo local (sin Docker)

1. Configure `USUARIOS_URL=http://localhost:5000`, `ASESORES_URL=http://localhost:5001` y `MONOLITO_URL=http://localhost:5002` en su entorno.
2. Inicie cada servicio Java en terminales separadas desde `BioHouseBack/`:
   ```bash
   # En microusuarios/, microasesores/, monolito/ y .proxy/
   ./mvnw spring-boot:run
   ```
3. Inicie el frontend Angular con proxy automático hacia el API Gateway (`localhost:8081`):
   ```bash
   cd Frontend
   npm install
   npm start
   ```

### 4. Ejecutar pruebas

```bash
# Pruebas unitarias del Frontend (Karma + Jasmine)
cd Frontend
npm test

# Pruebas unitarias / de integración del Monolito (JUnit + H2)
cd BioHouseBack/monolito
./mvnw test
```

---

## Estado del Proyecto y Metodología

El desarrollo se gestiona bajo **SCRUM** (organizado en 11 sprints), priorizando desde las primeras iteraciones la mitigación del mayor riesgo técnico: el motor de modelado 3D paramétrico y su persistencia compacta.

| Módulo | Estado de avance | Observaciones |
| :--- | :---: | :--- |
| **Gestión de usuarios y autenticación (Auth0 + RBAC)** | `90% – 100%` | Flujos de registro, roles y seguridad en gateway y microservicios consolidados |
| **Motor 3D Bloqueplas y persistencia compacta** | `80% – 100%` | Colocación de bloques/medios bloques, columnas, hasta 5 pisos, puertas/ventanas, texturas PBR, cálculo de área Wall-Follower y guardado compacto en BD |
| **Módulo de cotizaciones, reportes y administración** | `~50%` | En consolidación activa (refinamiento de flujos comerciales, precios dinámicos y reportes) |

### Visión a Mediano Plazo

- Incorporar capacidades más avanzadas de modelado estructural modular.
- Refinar la precisión en el desglose de costos, desperdicios y análisis de materiales Bloqueplas.
- Fortalecer el seguimiento comercial bidireccional entre clientes y asesores para escalar hacia una solución empresarial en el sector constructivo.
