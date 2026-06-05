# Arquitectura del Motor 3D - BioHouse Construct

## Vision general

El motor 3D de BioHouse Construct es un editor arquitectonico basado en Three.js que permite disenar modelos de viviendas modulares usando bloques "Bloqueplas". El sistema maneja colocacion de bloques, construccion de muros, insercion de puertas/ventanas, gestion de pisos multiples y calculo de areas.

## Flujo de datos

```
ActionsModel (Toolbar UI)
    |
    v
CubeSelectionService (Event bus RxJS)
    |
    v
Model3d (Orquestador principal)
    |
    +---> SceneService (Escena Three.js, camara, renderer, entorno)
    +---> AssetLoaderService (Carga de texturas y modelos GLB)
    +---> BlockBuilderService (Colocacion de bloques, segmentos, columnas, muros)
    +---> SelectionService (Raycaster, hover, click, highlighting)
    +---> DecorationService (Puertas y ventanas)
    +---> OverlayService (Botones flotantes 3D proyectados a 2D)
    +---> FloorManagerService (Pisos, niveles, opacidad, losas)
    +---> DeleteService (Eliminacion multiple con confirmacion)
    +---> ModelStateService (Sincronizacion escena -> DTOs -> API)
    |
    v
Model3dService (HTTP -> Backend Spring Boot)
```

## Sistema de coordenadas

- Eje X: horizontal (largo de bloques rotados)
- Eje Y: vertical (altura)
- Eje Z: profundidad (largo de bloques no rotados)
- Unidad del motor: 1 unidad = 0.25 metros reales
- Bloque completo: 3.0 unidades de largo (0.75m reales)
- Medio bloque: 1.5 unidades de largo (0.375m reales)
- Ancho del bloque: 0.4 unidades
- Altura del piso (entrepiso): ~10.4 unidades (~2.6m reales)
- Maximo de pisos: 5
- Maximo bloques por segmento recto: 6

## Roles del sistema

| Rol | Acceso |
|-----|--------|
| ADMIN | Dashboard admin, gestion de usuarios, asesores, cotizaciones, reportes, precios, proyectos |
| ASESOR | Dashboard asesor, proyectos asignados, clientes, cotizaciones |
| CLIENTE | Dashboard cliente, disenador 3D, proyectos, perfil |

## Modos de operacion del editor 3D

El editor 3D opera en modos mutuamente excluyentes:

1. **Exploracion (default)**: OrbitControls, clic selecciona/deselecciona bloques
2. **Colocacion de bloques**: Activo via boton "Add Brick". Clic en bloque existente muestra botones flotantes para extender muros.
3. **Construccion de muros**: Eleva 16 niveles de bloques sobre la base actual. Requiere minimo 3 bloques base.
4. **Decoracion**: Coloca puertas/ventanas. Controles WASD para mover, Q para rotar, L para confirmar, ESC para cancelar.
5. **Eliminacion**: Seleccion multiple con highlight rojo. Tecla D para confirmar. Clic derecho para eliminar bloque individual.

## Formato de guardado (Compacto)

El sistema guarda modelos en un formato compacto compuesto por:

### WallSegmentDTO
Describe un segmento recto de pared (max 6 bloques consecutivos en linea recta).

Campos: `startX`, `startZ` (origen), `direction` ('+x'/'-x'/'+z'/'-z'), `blockCount`, `blockSize` ('full'/'half'), `floorLevel`.

### BlockModificationDTO
Describe bloques anadidos o eliminados fuera de los segmentos.

Campos: `type` ('deleted'/'added'), `positionX/Y/Z`, `blockSize`, `rotationY`, `floorLevel`.

### FloorMetadataDTO
Metadatos de cada piso.

Campos: `level`, `wallsBuilt`, `hasFloorSlab`, `hasCeilingSlab`, `opacity`, `area`.

## Servicios del motor

### SceneService
Gestiona la escena Three.js: renderer WebGL, camara perspectiva, OrbitControls, luces, skybox HDR, suelo con textura de pasto y montanas de borde.

Metodos clave:
- `initialize(container, onControlsChange)` - Configura escena, camara y controles
- `getConcreteMaterial(opacity)` - Material de bloques
- `getColumnMaterial()` - Material de columnas
- `getWalls(level?)` - Obtiene muros, opcionalmente filtrados por piso
- `clearModelElements()` - Limpia solo elementos del modelo (no entorno)
- `updateWallsOpacity(opacity)` / `updateFloorOpacity(level, opacity)` - Control de opacidad

### AssetLoaderService
Carga texturas (pasto, concreto PBR, columnas corrugadas) y modelos GLB (bloque, puerta, ventana).

### BlockBuilderService
Nucleo del motor. Gestiona:
- Colocacion de bloques con seguimiento de segmentos
- Limite de 6 bloques por segmento recto
- Columnas cada 6 bloques consecutivos
- Construccion de muros de 16 niveles
- Calculo de area con algoritmo wall-follower (mano derecha)
- Sistema de guardado/carga en formato compacto

### SelectionService
Maneja el Raycaster para deteccion de clics en objetos 3D. Proporciona highlighting (bloque seleccionado en rojo, deseleccionado en blanco) y metodos para encontrar raices de grupos.

### DecorationService
Gestiona la colocacion interactiva de puertas y ventanas. Controles WASD para movimiento, Q para rotacion. Al colocar una decoracion, elimina los bloques superpuestos y los guarda para posible restauracion.

### OverlayService
Proyecta botones flotantes de coordenadas 3D a pantalla 2D. Calcula posiciones para construir hacia adelante, atras, esquinas. Respeta slots "ocupados" para evitar botones duplicados.

### FloorManagerService
Gestiona pisos (max 5). Cada piso tiene: nivel, altura base, opacidad, losa mesh, area. Proporciona `activeFloor$` y `floors$` observables.

### DeleteService
Modo de eliminacion multiple. Permite seleccionar varios elementos (con highlight rojo), confirmar con tecla D. Al eliminar decoraciones, restaura los bloques reemplazados.

### ModelStateService
Sincroniza el estado de la escena 3D con los DTOs para guardado/API. Extrae segmentos, modificaciones y metadatos de pisos desde la escena.

### Model3dService (api-services.ts)
Cliente HTTP para el backend Spring Boot. Endpoints: save, update, list, search, delete, generateReport.

## Algoritmos clave

### Calculo de area (Wall-follower)
1. Construye un grafo donde los nodos son las esquinas de los bloques y las aristas son los muros.
2. Encuentra el nodo mas externo (menor X).
3. Recorre el grafo con la regla de la mano derecha (giro mas cerrado a la derecha en cada interseccion).
4. El poligono resultante es el perimetro exterior.
5. Calcula area con `THREE.ShapeUtils.area()`.
6. Aplica "inset" para descontar grosor de pared.
7. Convierte unidades del motor a metros cuadrados (factor 0.0625).

### Extraccion de segmentos para guardado
1. Por cada piso, separa bloques base (suelo) de bloques elevados.
2. Agrupa bloques base colineales y contiguos en segmentos de pared.
3. Bloques base que no forman segmentos -> modificaciones 'added'.
4. Bloques elevados faltantes respecto a 16 niveles -> modificaciones 'deleted'.
5. Los segmentos + modificaciones permiten reconstruir la escena exactamente.

## Dependencia entre servicios

```
SceneService <-- AssetLoaderService
     ^
     |
BlockBuilderService <-- SceneService, AssetLoaderService, FloorManagerService
     ^
     |
SelectionService <-- SceneService
     ^
     |
DecorationService <-- SceneService, BlockBuilderService, AssetLoaderService, CubeSelectionService
     ^
     |
OverlayService <-- SceneService, CubeSelectionService, DeleteService
     ^
     |
FloorManagerService <-- SceneService
     ^
     |
DeleteService <-- SelectionService, SceneService, BlockBuilderService
     ^
     |
ModelStateService <-- Model3dService, AuthService, BlockBuilderService
     ^
     |
Model3d (Componente) <-- Todos los servicios anteriores
```

## Flujo de inicializacion

1. `Model3d.ngAfterViewInit()` -> `initializeEngine()`
2. `SceneService.initialize()` -> Renderer, camara, controles, HDR, pasto, montanas
3. `SelectionService.initialize()` -> Eventos mousemove y click en canvas
4. `BlockBuilderService.loadBlockModel()` -> Carga GLB del bloque
5. Si hay `modelId`: carga desde API -> `loadModel()`
6. Si no: coloca bloque inicial en (0,0) -> `buildCube(0, 0, 'full', 1, true)`
7. `setupSubscriptions()` -> Conecta event bus de CubeSelectionService
8. `animate()` -> Bucle requestAnimationFrame

## Flujo de guardado

1. Usuario hace clic en "Guardar" en ActionsModel
2. `ModelStateService.save()` -> `syncFromScene()` -> `extractAllFloorsData()`
3. Se extraen wallSegments, modifications, floors de la escena
4. Se filtran materials legacy (columnas, decoraciones, bloques raised no cubiertos)
5. `saveModel()` o `updateModel()` via HTTP dependiendo si ya tiene ID
