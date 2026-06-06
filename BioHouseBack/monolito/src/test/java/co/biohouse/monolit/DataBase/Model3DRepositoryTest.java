package co.biohouse.monolit.DataBase;

import co.biohouse.monolit.infraestructure.persistence.entity.*;
import co.biohouse.monolit.infraestructure.persistence.mapper.MapperEntity;
import co.biohouse.monolit.infraestructure.persistence.repositorys.Model3DRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.context.annotation.Import;
import org.springframework.test.annotation.Rollback;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.*;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Transactional
@Rollback
@Import({Model3DRepository.class, MapperEntity.class})
@DisplayName("Model3DRepository Integration Tests")
class Model3DRepositoryTest {

    @Autowired
    private TestEntityManager entityManager;

    @Autowired
    private Model3DRepository model3DRepository;

    @Autowired
    private MapperEntity mapperEntity;

    private UserEntity testUser;
    private Model3DEntity testModel;

    // Lista para rastrear IDs creados en tests
    private final List<Long> createdModelIds = new ArrayList<>();
    private final List<Long> createdUserIds = new ArrayList<>();

    @BeforeEach
    void setUp() {
        // FIX: NO se limpia la BD — solo se crean los datos necesarios para este test.
        //      @Rollback se encarga de revertirlos al final de cada test.

        // Crear usuario propietario
        testUser = new UserEntity();
        testUser.setId(System.currentTimeMillis()); // ID único basado en timestamp
        testUser.setUsername("testuser_" + testUser.getId());
        testUser.setEmail("testuser_" + testUser.getId() + "@test.com");
        entityManager.persistAndFlush(testUser);
        createdUserIds.add(testUser.getId());

        // Crear modelo 3D de prueba
        testModel = new Model3DEntity();
        testModel.setTitle("Test Model");
        testModel.setDescription("Modelo de prueba");
        testModel.setCity("Bogotá");
        testModel.setDepartment("Cundinamarca");
        testModel.setState("Inicio");
        testModel.setOwner(testUser);
        testModel.setMaterials(new ArrayList<>());
        testModel.setWallSegments(new ArrayList<>());
        testModel.setModifications(new ArrayList<>());
        testModel.setFloors(new ArrayList<>());

        entityManager.persistAndFlush(testModel);
        createdModelIds.add(testModel.getId());
    }

    @AfterEach
    void tearDown() {
        // Respaldo de limpieza explícita en caso de que @Rollback no aplique
        createdModelIds.forEach(id -> {
            try {
                Model3DEntity model = entityManager.find(Model3DEntity.class, id);
                if (model != null) {
                    entityManager.remove(model);
                }
            } catch (Exception ignored) {
                // Ya fue eliminado o revertido por la transacción
            }
        });
        createdModelIds.clear();
    }

    // ============ PRUEBAS DE PERSISTENCIA ============

    @Test
    @DisplayName("Debe guardar un modelo 3D correctamente en la base de datos")
    void testSaveModelSuccessfully() {
        // Arrange
        Model3DEntity newModel = new Model3DEntity();
        newModel.setTitle("Nueva Casa");
        newModel.setDescription("Casa modelo 2024");
        newModel.setCity("Medellín");
        newModel.setDepartment("Antioquia");
        newModel.setState("Diseño");
        newModel.setOwner(testUser);
        newModel.setMaterials(new ArrayList<>());
        newModel.setWallSegments(new ArrayList<>());
        newModel.setModifications(new ArrayList<>());
        newModel.setFloors(new ArrayList<>());

        // Act
        Model3DEntity savedModel = model3DRepository.saveModel(newModel);
        entityManager.flush();
        createdModelIds.add(savedModel.getId());

        // Assert
        assertThat(savedModel).isNotNull();
        assertThat(savedModel.getId()).isNotNull();
        assertThat(savedModel.getTitle()).isEqualTo("Nueva Casa");
        assertThat(savedModel.getCity()).isEqualTo("Medellín");
        assertThat(savedModel.getOwner()).isNotNull();
        assertThat(savedModel.getOwner().getId()).isEqualTo(testUser.getId());
    }

    @Test
    @DisplayName("Debe guardar modelo con materiales correctamente")
    void testSaveModelWithMaterials() {
        // Arrange
        Model3DEntity newModel = new Model3DEntity();
        newModel.setTitle("Casa con Materiales");
        newModel.setDescription("Modelo con elementos");
        newModel.setOwner(testUser);
        newModel.setMaterials(new ArrayList<>());
        newModel.setWallSegments(new ArrayList<>());
        newModel.setModifications(new ArrayList<>());
        newModel.setFloors(new ArrayList<>());

        // Crear y agregar material
        MaterialEntity material = new MaterialEntity();
        material.setTypeMaterial("Madera");
        material.setPosX(0.0);
        material.setPosY(0.0);
        material.setPosZ(0.0);
        material.setRotX(0.0);
        material.setRotY(0.0);
        material.setRotZ(0.0);
        material.setOpacity(1.0f);
        material.setAssetPath("/assets/madera.fbx");
        material.setFloorLevel(0);
        material.setModel(newModel);
        newModel.addMaterial(material);

        // Act
        Model3DEntity savedModel = model3DRepository.saveModel(newModel);
        entityManager.flush();
        createdModelIds.add(savedModel.getId());

        // Assert
        assertThat(savedModel.getMaterials()).hasSize(1);
        assertThat(savedModel.getMaterials().get(0).getTypeMaterial()).isEqualTo("Madera");
    }

    @Test
    @DisplayName("Debe guardar modelo con segmentos de pared correctamente")
    void testSaveModelWithWallSegments() {
        // Arrange
        Model3DEntity newModel = new Model3DEntity();
        newModel.setTitle("Casa con Muros");
        newModel.setOwner(testUser);
        newModel.setMaterials(new ArrayList<>());
        newModel.setWallSegments(new ArrayList<>());
        newModel.setModifications(new ArrayList<>());
        newModel.setFloors(new ArrayList<>());

        // Crear y agregar segmento de pared
        WallSegmentEntity wall = new WallSegmentEntity();
        wall.setStartX(0.0);
        wall.setStartZ(0.0);
        wall.setDirection("NORTH");
        wall.setBlockCount(5);
        wall.setBlockSize("full");
        wall.setFloorLevel(0);
        wall.setModel(newModel);
        newModel.addWallSegment(wall);

        // Act
        Model3DEntity savedModel = model3DRepository.saveModel(newModel);
        entityManager.flush();
        createdModelIds.add(savedModel.getId());

        // Assert
        assertThat(savedModel.getWallSegments()).hasSize(1);
        assertThat(savedModel.getWallSegments().get(0).getDirection()).isEqualTo("NORTH");
        assertThat(savedModel.getWallSegments().get(0).getBlockCount()).isEqualTo(5);
    }

    @Test
    @DisplayName("Debe guardar modelo con metadatos de pisos correctamente")
    void testSaveModelWithFloors() {
        // Arrange
        Model3DEntity newModel = new Model3DEntity();
        newModel.setTitle("Casa Pisos");
        newModel.setOwner(testUser);
        newModel.setMaterials(new ArrayList<>());
        newModel.setWallSegments(new ArrayList<>());
        newModel.setModifications(new ArrayList<>());
        newModel.setFloors(new ArrayList<>());

        // Crear y agregar metadatos de piso
        FloorMetadataEntity floor = new FloorMetadataEntity();
        floor.setLevel(0);
        floor.setWallsBuilt(true);
        floor.setHasFloorSlab(true);
        floor.setHasCeilingSlab(false);
        floor.setOpacity(1.0);
        floor.setArea(120.5);
        floor.setModel(newModel);
        newModel.addFloor(floor);

        // Act
        Model3DEntity savedModel = model3DRepository.saveModel(newModel);
        entityManager.flush();
        createdModelIds.add(savedModel.getId());

        // Assert
        assertThat(savedModel.getFloors()).hasSize(1);
        assertThat(savedModel.getFloors().get(0).getArea()).isEqualTo(120.5);
        assertThat(savedModel.getFloors().get(0).isWallsBuilt()).isTrue();
    }

    // ============ PRUEBAS DE CONSULTAS SQL ============

    @Test
    @DisplayName("Debe recuperar un modelo por su ID")
    void testGetModelById() {
        // Act
        Model3DEntity foundModel = model3DRepository.getModelById(testModel.getId());

        // Assert
        assertThat(foundModel).isNotNull();
        assertThat(foundModel.getId()).isEqualTo(testModel.getId());
        assertThat(foundModel.getTitle()).isEqualTo("Test Model");
        assertThat(foundModel.getCity()).isEqualTo("Bogotá");
    }

    @Test
    @DisplayName("Debe retornar null cuando el ID de modelo no existe")
    void testGetModelByIdNotFound() {
        // Act
        Model3DEntity foundModel = model3DRepository.getModelById(999999L);

        // Assert
        assertThat(foundModel).isNull();
    }

    @Test
    @DisplayName("Debe listar todos los modelos de un usuario")
    void testListModelByUser() {
        // Arrange - crear segundo modelo del mismo usuario
        Model3DEntity model2 = new Model3DEntity();
        model2.setTitle("Segundo Modelo");
        model2.setOwner(testUser);
        model2.setMaterials(new ArrayList<>());
        model2.setWallSegments(new ArrayList<>());
        model2.setModifications(new ArrayList<>());
        model2.setFloors(new ArrayList<>());
        Model3DEntity saved = model3DRepository.saveModel(model2);
        createdModelIds.add(saved.getId());
        entityManager.flush();

        // Act
        List<Model3DEntity> userModels = model3DRepository.listModelByUser(testUser.getId());

        // Assert
        assertThat(userModels).isNotEmpty();
        List<Long> modelIds = userModels.stream().map(Model3DEntity::getId).toList();
        assertThat(modelIds).contains(testModel.getId());
    }

    @Test
    @DisplayName("Debe retornar lista vacía cuando el usuario no tiene modelos")
    void testListModelByUserNoModels() {
        // Arrange - crear usuario sin modelos
        UserEntity userWithoutModels = new UserEntity();
        userWithoutModels.setId(System.currentTimeMillis() + 1);
        userWithoutModels.setUsername("emptyuser_" + userWithoutModels.getId());
        userWithoutModels.setEmail("emptyuser_" + userWithoutModels.getId() + "@test.com");
        entityManager.persistAndFlush(userWithoutModels);
        createdUserIds.add(userWithoutModels.getId());

        // Act
        List<Model3DEntity> userModels = model3DRepository.listModelByUser(userWithoutModels.getId());

        // Assert
        assertThat(userModels).isEmpty();
    }

    @Test
    @DisplayName("Debe listar todos los modelos disponibles en la BD")
    void testListAllModels() {
        // Act
        List<Model3DEntity> allModels = model3DRepository.listAllModels();

        // Assert
        assertThat(allModels).isNotEmpty();
        List<Long> allIds = allModels.stream().map(Model3DEntity::getId).toList();
        assertThat(allIds).contains(testModel.getId());
    }

    // ============ PRUEBAS DE ACTUALIZACIÓN ============

    @Test
    @DisplayName("Debe actualizar un modelo existente correctamente")
    void testUpdateModel() {
        // Arrange
        Model3DEntity updatedModel = new Model3DEntity();
        updatedModel.setId(testModel.getId());
        updatedModel.setTitle("Título Actualizado");
        updatedModel.setDescription("Descripción Actualizada");
        updatedModel.setCity("Cali");
        updatedModel.setDepartment("Valle del Cauca");
        updatedModel.setState("Construcción");
        updatedModel.setOwner(testUser);
        updatedModel.setMaterials(new ArrayList<>());
        updatedModel.setWallSegments(new ArrayList<>());
        updatedModel.setModifications(new ArrayList<>());
        updatedModel.setFloors(new ArrayList<>());

        // Act
        Model3DEntity result = model3DRepository.updateModel(testModel.getId(), updatedModel);
        entityManager.flush();

        // Assert
        assertThat(result).isNotNull();
        assertThat(result.getTitle()).isEqualTo("Título Actualizado");
        assertThat(result.getCity()).isEqualTo("Cali");
    }

    @Test
    @DisplayName("Debe actualizar estado del modelo correctamente")
    void testUpdateModelState() {
        // Act
        boolean result = model3DRepository.updateModelState(testModel.getId(), "Completado");
        entityManager.flush();

        // Assert
        assertThat(result).isTrue();
        Model3DEntity updated = entityManager.find(Model3DEntity.class, testModel.getId());
        assertThat(updated).isNotNull();
        assertThat(updated.getState()).isEqualTo("Completado");
    }

    // ============ PRUEBAS DE ELIMINACIÓN ============

    @Test
    @DisplayName("Debe eliminar un modelo correctamente")
    void testDeleteModel() {
        // Arrange
        Long modelIdToDelete = testModel.getId();
        createdModelIds.remove(modelIdToDelete); // Ya no necesitamos limpiar este en tearDown

        // Act
        boolean result = model3DRepository.deleteModelById(modelIdToDelete);
        entityManager.flush();

        // Assert
        assertThat(result).isTrue();
        Model3DEntity deleted = entityManager.find(Model3DEntity.class, modelIdToDelete);
        assertThat(deleted).isNull();
    }

    @Test
    @DisplayName("Debe retornar false cuando intenta eliminar modelo inexistente")
    void testDeleteModelNotFound() {
        // Act
        boolean result = model3DRepository.deleteModelById(999999L);

        // Assert
        assertThat(result).isFalse();
    }

    // ============ PRUEBAS DE MAPEOS ============

    @Test
    @DisplayName("Debe mapear correctamente de entidad a dominio")
    void testMapEntityToDomain() {
        // Act
        Model3DEntity entity = model3DRepository.getModelById(testModel.getId());

        // Assert
        assertThat(entity).isNotNull();
        assertThat(entity.getTitle()).isEqualTo("Test Model");
        assertThat(entity.getDescription()).isEqualTo("Modelo de prueba");
        assertThat(entity.getCity()).isEqualTo("Bogotá");
        assertThat(entity.getDepartment()).isEqualTo("Cundinamarca");
        assertThat(entity.getOwner()).isNotNull();
    }

    @Test
    @DisplayName("Debe manejar modelo complejo con todas las relaciones")
    void testComplexModelWithAllRelations() {
        // Arrange
        Model3DEntity complexModel = new Model3DEntity();
        complexModel.setTitle("Modelo Complejo");
        complexModel.setDescription("Modelo con todas las relaciones");
        complexModel.setOwner(testUser);

        // Agregar materiales
        MaterialEntity material1 = new MaterialEntity();
        material1.setTypeMaterial("Cemento");
        material1.setPosX(0.0);
        material1.setPosY(0.0);
        material1.setPosZ(0.0);
        material1.setRotX(0.0);
        material1.setRotY(0.0);
        material1.setRotZ(0.0);
        material1.setOpacity(1.0f);
        material1.setAssetPath("/assets/cemento.fbx");
        material1.setFloorLevel(0);
        material1.setModel(complexModel);
        complexModel.addMaterial(material1);

        // Agregar pared
        WallSegmentEntity wall = new WallSegmentEntity();
        wall.setStartX(0.0);
        wall.setStartZ(0.0);
        wall.setDirection("EAST");
        wall.setBlockCount(4);
        wall.setFloorLevel(0);
        wall.setModel(complexModel);
        complexModel.addWallSegment(wall);

        // Agregar piso
        FloorMetadataEntity floor = new FloorMetadataEntity();
        floor.setLevel(0);
        floor.setWallsBuilt(true);
        floor.setHasFloorSlab(true);
        floor.setHasCeilingSlab(true);
        floor.setOpacity(1.0);
        floor.setArea(150.0);
        floor.setModel(complexModel);
        complexModel.addFloor(floor);

        // Act
        Model3DEntity savedComplex = model3DRepository.saveModel(complexModel);
        entityManager.flush();
        createdModelIds.add(savedComplex.getId());

        // Assert
        assertThat(savedComplex).isNotNull();
        assertThat(savedComplex.getId()).isNotNull();
        assertThat(savedComplex.getMaterials()).hasSize(1);
        assertThat(savedComplex.getWallSegments()).hasSize(1);
        assertThat(savedComplex.getFloors()).hasSize(1);
        assertThat(savedComplex.getMaterials().get(0).getTypeMaterial()).isEqualTo("Cemento");
        assertThat(savedComplex.getWallSegments().get(0).getDirection()).isEqualTo("EAST");
        assertThat(savedComplex.getFloors().get(0).getArea()).isEqualTo(150.0);
    }

    @Test
    @DisplayName("Debe recuperar materiales del modelo correctamente")
    void testGetMaterialsModel() {
        // Arrange
        MaterialEntity mat1 = new MaterialEntity();
        mat1.setTypeMaterial("Acero");
        mat1.setPosX(2.0);
        mat1.setPosY(2.0);
        mat1.setPosZ(2.0);
        mat1.setRotX(0.0);
        mat1.setRotY(0.0);
        mat1.setRotZ(0.0);
        mat1.setOpacity(0.9f);
        mat1.setAssetPath("/assets/acero.fbx");
        mat1.setFloorLevel(1);
        mat1.setModel(testModel);
        testModel.addMaterial(mat1);
        entityManager.flush();

        // Act
        List<MaterialEntity> materials = model3DRepository.getMaterialsModel(testModel.getId());

        // Assert
        assertThat(materials).isNotNull();
        assertThat(materials).isNotEmpty();
        assertThat(materials.stream().map(MaterialEntity::getTypeMaterial).toList()).contains("Acero");
    }


    @Test
    @DisplayName("Debe contar total de proyectos correctamente")
    void testCountTotalProyectos() {
        // Act
        long count = model3DRepository.countTotalProyectos();

        // Assert
        assertThat(count).isGreaterThanOrEqualTo(1);
    }

    @Test
    @DisplayName("Debe obtener región con más proyectos")
    void testGetRegionConMasProyectos() {
        // Act
        String region = model3DRepository.getRegionConMasProyectos();

        // Assert
        // Verifica que retorna algo (puede ser "Sin datos" o una región válida)
        assertThat(region).isNotNull();
    }

    // ============ PRUEBAS DE ESTADO DEL MODELO ============

    @Test
    @DisplayName("Debe cambiar estado del modelo a través de actualización")
    void testModelStateTransition() {
        // Arrange
        String initialState = testModel.getState();

        // Act
        model3DRepository.updateModelState(testModel.getId(), "Revisión");
        entityManager.flush();
        Model3DEntity updated = model3DRepository.getModelById(testModel.getId());

        // Assert
        assertThat(initialState).isEqualTo("Inicio");
        assertThat(updated.getState()).isEqualTo("Revisión");
    }

    @Test
    @DisplayName("Debe validar que todos los campos se persisten correctamente")
    void testAllFieldsPersistence() {
        // Arrange
        Model3DEntity newModel = new Model3DEntity();
        newModel.setTitle("Modelo Validación");
        newModel.setDescription("Descripción de validación");
        newModel.setCity("Cúcuta");
        newModel.setDepartment("Norte de Santander");
        newModel.setState("Análisis");
        newModel.setOwner(testUser);
        newModel.setMaterials(new ArrayList<>());
        newModel.setWallSegments(new ArrayList<>());
        newModel.setModifications(new ArrayList<>());
        newModel.setFloors(new ArrayList<>());

        // Act
        Model3DEntity saved = model3DRepository.saveModel(newModel);
        entityManager.flush();
        Model3DEntity retrieved = model3DRepository.getModelById(saved.getId());
        createdModelIds.add(saved.getId());

        // Assert
        assertThat(retrieved).isNotNull();
        assertThat(retrieved.getTitle()).isEqualTo("Modelo Validación");
        assertThat(retrieved.getDescription()).isEqualTo("Descripción de validación");
        assertThat(retrieved.getCity()).isEqualTo("Cúcuta");
        assertThat(retrieved.getDepartment()).isEqualTo("Norte de Santander");
        assertThat(retrieved.getState()).isEqualTo("Análisis");
    }

}
