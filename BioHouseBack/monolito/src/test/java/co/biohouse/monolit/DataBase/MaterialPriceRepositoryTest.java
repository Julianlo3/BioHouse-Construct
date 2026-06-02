package co.biohouse.monolit.DataBase;

import co.biohouse.monolit.infraestructure.persistence.entity.MaterialPriceEntity;
import co.biohouse.monolit.infraestructure.persistence.repositorys.MaterialPriceJpaRepository;
import co.biohouse.monolit.infraestructure.persistence.repositorys.MaterialPriceRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.annotation.Rollback;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;

@DataJpaTest
// FIX: conectar a PostgreSQL real en lugar de H2 embebido
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
// FIX: cada test se ejecuta en una transacción que se revierte al final,
//      así no quedan registros en la BD real
@Transactional
@Rollback
@DisplayName("MaterialPriceRepository Integration Tests")
class MaterialPriceRepositoryTest {

    @Autowired
    private TestEntityManager entityManager;

    @Autowired
    private MaterialPriceJpaRepository jpaRepository;

    private MaterialPriceRepository materialPriceRepository;

    private MaterialPriceEntity testMaterial;
    private UUID testUuid;

    // Lista para rastrear UUIDs creados en tests sin @Rollback explícito
    private final List<UUID> createdUuids = new ArrayList<>();

    @BeforeEach
    void setUp() {
        materialPriceRepository = new MaterialPriceRepository(jpaRepository);

        // FIX: NO se limpia la BD — solo se crean los datos necesarios para este test.
        //      @Rollback se encarga de revertirlos al final de cada test.
        testMaterial = new MaterialPriceEntity();
        testUuid = UUID.randomUUID();
        testMaterial.setUuid(testUuid);
        testMaterial.setTypeMaterial("Cemento_test_" + testUuid); // nombre único por ejecución
        testMaterial.setDescription("Cemento tipo Portland");
        testMaterial.setPrice(50000.0);

        entityManager.persistAndFlush(testMaterial);
        createdUuids.add(testUuid);
    }

    @AfterEach
    void tearDown() {
        // Respaldo de limpieza explícita en caso de que @Rollback no aplique
        // (por ejemplo tests con @Commit). Elimina solo los registros creados en este test.
        createdUuids.forEach(uuid -> {
            try {
                materialPriceRepository.deletePrice(uuid);
            } catch (Exception ignored) {
                // Ya fue eliminado o revertido por la transacción
            }
        });
        createdUuids.clear();
    }

    // ============ PRUEBAS DE PERSISTENCIA ============

    @Test
    @DisplayName("Debe guardar un material correctamente en la base de datos")
    void testSavePriceSuccessfully() {
        // Arrange — UUID único para no colisionar con otros registros existentes
        UUID newUuid = UUID.randomUUID();
        MaterialPriceEntity newMaterial = new MaterialPriceEntity();
        newMaterial.setUuid(newUuid);
        newMaterial.setTypeMaterial("Acero_test_" + newUuid);
        newMaterial.setDescription("Acero estructural");
        newMaterial.setPrice(75000.0);
        createdUuids.add(newUuid);

        // Act
        MaterialPriceEntity savedMaterial = materialPriceRepository.savePrice(newMaterial);
        entityManager.flush();

        // Assert
        assertThat(savedMaterial).isNotNull();
        assertThat(savedMaterial.getId()).isNotNull();
        assertThat(savedMaterial.getUuid()).isNotNull();
        assertThat(savedMaterial.getTypeMaterial()).startsWith("Acero_test_");
        assertThat(savedMaterial.getPrice()).isEqualTo(75000.0);
    }

    @Test
    @DisplayName("El UUID debe ser único y no actualizable")
    void testUuidIsUniqueAndNotUpdatable() {
        // Arrange
        UUID originalUuid = testMaterial.getUuid();
        MaterialPriceEntity retrievedMaterial = entityManager.find(MaterialPriceEntity.class, testMaterial.getId());

        // Act & Assert
        assertThat(retrievedMaterial.getUuid()).isEqualTo(originalUuid);
        assertThat(retrievedMaterial.getUuid()).isNotNull();
    }

    @Test
    @DisplayName("Las fechas de creación y actualización deben establecerse automáticamente")
    void testTimestampsAreSetAutomatically() {
        // Arrange
        UUID newUuid = UUID.randomUUID();
        MaterialPriceEntity newMaterial = new MaterialPriceEntity();
        newMaterial.setUuid(newUuid);
        newMaterial.setTypeMaterial("Madera_test_" + newUuid);
        newMaterial.setDescription("Madera de pino");
        newMaterial.setPrice(30000.0);
        createdUuids.add(newUuid);

        // Act
        materialPriceRepository.savePrice(newMaterial);
        entityManager.flush();

        // Assert
        assertThat(newMaterial.getCreatedAt()).isNotNull();
        assertThat(newMaterial.getUpdatedAt()).isNotNull();
        assertThat(newMaterial.getCreatedAt()).isEqualTo(newMaterial.getUpdatedAt());
    }

    // ============ PRUEBAS DE CONSULTAS ============

    @Test
    @DisplayName("Debe obtener los materiales creados en este test")
    void testGetAllPricesContainsCreatedMaterials() {
        // Arrange — segundo material exclusivo de este test
        UUID uuid2 = UUID.randomUUID();
        MaterialPriceEntity material2 = new MaterialPriceEntity();
        material2.setUuid(uuid2);
        material2.setTypeMaterial("Arena_test_" + uuid2);
        material2.setDescription("Arena fina");
        material2.setPrice(20000.0);
        jpaRepository.save(material2);
        createdUuids.add(uuid2);

        // Act
        List<MaterialPriceEntity> allMaterials = materialPriceRepository.getAllPrices();

        // Assert — verificamos que los materiales del test están presentes,
        //           sin asumir que son los únicos en la BD
        List<UUID> allUuids = allMaterials.stream()
                .map(MaterialPriceEntity::getUuid)
                .toList();

        assertThat(allUuids).contains(testUuid, uuid2);
    }

    @Test
    @DisplayName("Debe buscar material por tipo correctamente")
    void testGetPriceByType() {
        // Usamos el typeMaterial único generado en setUp
        String uniqueType = testMaterial.getTypeMaterial();

        // Act
        Optional<MaterialPriceEntity> foundMaterial = materialPriceRepository.getPriceByType(uniqueType);

        // Assert
        assertThat(foundMaterial).isPresent();
        assertThat(foundMaterial.get().getTypeMaterial()).isEqualTo(uniqueType);
        assertThat(foundMaterial.get().getPrice()).isEqualTo(50000.0);
        assertThat(foundMaterial.get().getDescription()).isEqualTo("Cemento tipo Portland");
    }

    @Test
    @DisplayName("Debe retornar Optional vacío cuando no existe el tipo de material")
    void testGetPriceByTypeNotFound() {
        // Act — UUID en el nombre garantiza que no existe
        Optional<MaterialPriceEntity> foundMaterial =
                materialPriceRepository.getPriceByType("Material_inexistente_" + UUID.randomUUID());

        // Assert
        assertThat(foundMaterial).isEmpty();
    }

    @Test
    @DisplayName("Debe buscar material por UUID correctamente")
    void testGetPriceByUuid() {
        // Act
        MaterialPriceEntity foundMaterial = materialPriceRepository.getPriceByUuid(testUuid);

        // Assert
        assertThat(foundMaterial).isNotNull();
        assertThat(foundMaterial.getUuid()).isEqualTo(testUuid);
        assertThat(foundMaterial.getTypeMaterial()).isEqualTo(testMaterial.getTypeMaterial());
    }

    @Test
    @DisplayName("Debe retornar null cuando no existe material con el UUID")
    void testGetPriceByUuidNotFound() {
        // Act
        MaterialPriceEntity foundMaterial = materialPriceRepository.getPriceByUuid(UUID.randomUUID());

        // Assert
        assertThat(foundMaterial).isNull();
    }

    // ============ PRUEBAS DE ACTUALIZACIÓN ============

    @Test
    @DisplayName("Debe actualizar un material existente correctamente")
    void testUpdatePriceSuccessfully() {
        // Arrange
        String updatedType = "Cemento_Premium_test_" + testUuid;
        testMaterial.setTypeMaterial(updatedType);
        testMaterial.setPrice(55000.0);
        testMaterial.setDescription("Cemento mejorado");
        testMaterial.setUpdatedAt(LocalDateTime.now());

        // Act
        MaterialPriceEntity updatedMaterial = materialPriceRepository.updatePrice(testMaterial);
        entityManager.flush();

        // Assert
        assertThat(updatedMaterial).isNotNull();
        assertThat(updatedMaterial.getId()).isEqualTo(testMaterial.getId());
        assertThat(updatedMaterial.getTypeMaterial()).isEqualTo(updatedType);
        assertThat(updatedMaterial.getPrice()).isEqualTo(55000.0);
        assertThat(updatedMaterial.getUuid()).isEqualTo(testUuid); // UUID no cambia
    }

    @Test
    @DisplayName("Debe conservar la fecha de creación al actualizar")
    void testCreatedAtIsPreservedOnUpdate() {
        // Arrange
        LocalDateTime originalCreatedAt = testMaterial.getCreatedAt();
        testMaterial.setPrice(60000.0);
        testMaterial.setUpdatedAt(LocalDateTime.now());

        // Act
        MaterialPriceEntity updatedMaterial = materialPriceRepository.updatePrice(testMaterial);

        // Assert
        assertThat(updatedMaterial.getCreatedAt()).isEqualTo(originalCreatedAt);
        assertThat(updatedMaterial.getUpdatedAt()).isAfterOrEqualTo(originalCreatedAt);
    }

    @Test
    @DisplayName("Debe lanzar excepción cuando intenta actualizar material inexistente")
    void testUpdateNonExistentMaterialThrowsException() {
        // Arrange — entidad sin persistir, UUID inexistente en BD
        MaterialPriceEntity nonExistentMaterial = new MaterialPriceEntity();
        nonExistentMaterial.setUuid(UUID.randomUUID());
        nonExistentMaterial.setTypeMaterial("Material_fantasma_" + UUID.randomUUID());
        nonExistentMaterial.setPrice(100000.0);

        // Act & Assert
        assertThatThrownBy(() -> materialPriceRepository.updatePrice(nonExistentMaterial))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("No se encontró el material");
    }

    // ============ PRUEBAS DE ELIMINACIÓN ============

    @Test
    @DisplayName("Debe eliminar un material correctamente")
    void testDeletePriceSuccessfully() {
        // Act
        materialPriceRepository.deletePrice(testUuid);
        entityManager.flush();
        createdUuids.remove(testUuid); // ya eliminado, no intentar en tearDown

        // Assert
        Optional<MaterialPriceEntity> deletedMaterial = jpaRepository.findByUuid(testUuid);
        assertThat(deletedMaterial).isEmpty();
    }

    @Test
    @DisplayName("Debe manejar eliminación de UUID inexistente sin error")
    void testDeleteNonExistentMaterialDoesNotThrow() {
        // Act & Assert — UUID aleatorio que con certeza no existe
        assertThatCode(() -> materialPriceRepository.deletePrice(UUID.randomUUID()))
                .doesNotThrowAnyException();
    }

    // ============ PRUEBAS DE MAPEO Y ENTIDAD ============

    @Test
    @DisplayName("La entidad debe tener todos los campos requeridos")
    void testMaterialPriceEntityHasAllRequiredFields() {
        assertThat(testMaterial).hasFieldOrProperty("typeMaterial");
        assertThat(testMaterial).hasFieldOrProperty("description");
        assertThat(testMaterial).hasFieldOrProperty("price");
        assertThat(testMaterial).hasFieldOrProperty("uuid");
        assertThat(testMaterial).hasFieldOrProperty("createdAt");
        assertThat(testMaterial).hasFieldOrProperty("updatedAt");

        assertThat(testMaterial.getPrice()).isEqualTo(50000.0);
        assertThat(testMaterial.getDescription()).isEqualTo("Cemento tipo Portland");
    }

    @Test
    @DisplayName("Debe permitir establecer y obtener todos los atributos")
    void testMaterialPriceEntityGettersAndSetters() {
        // Arrange — objeto en memoria, sin persistir, no afecta BD
        MaterialPriceEntity material = new MaterialPriceEntity();
        UUID uuid = UUID.randomUUID();
        LocalDateTime now = LocalDateTime.now();

        // Act
        material.setUuid(uuid);
        material.setTypeMaterial("Grava_test_" + uuid);
        material.setDescription("Grava de río");
        material.setPrice(15000.0);
        material.setCreatedAt(now);
        material.setUpdatedAt(now);

        // Assert
        assertThat(material.getUuid()).isEqualTo(uuid);
        assertThat(material.getTypeMaterial()).startsWith("Grava_test_");
        assertThat(material.getDescription()).isEqualTo("Grava de río");
        assertThat(material.getPrice()).isEqualTo(15000.0);
        assertThat(material.getCreatedAt()).isEqualTo(now);
        assertThat(material.getUpdatedAt()).isEqualTo(now);
    }

    // ============ PRUEBAS DE VALIDACIONES EN BD ============

    @Test
    @DisplayName("El UUID debe ser único en la base de datos")
    void testUuidUniquenessConstraint() {
        // Arrange — intenta persistir con el mismo UUID que testMaterial
        MaterialPriceEntity duplicateMaterial = new MaterialPriceEntity();
        duplicateMaterial.setUuid(testUuid); // UUID duplicado
        duplicateMaterial.setTypeMaterial("Diferente_test_" + UUID.randomUUID());
        duplicateMaterial.setPrice(40000.0);

        // Act & Assert — PostgreSQL debe lanzar violación de constraint
        assertThatThrownBy(() -> {
            jpaRepository.save(duplicateMaterial);
            entityManager.flush();
        }).isInstanceOf(Exception.class);
    }

    @Test
    @DisplayName("Debe recuperar correctamente los materiales después de flush")
    void testPersistenceAfterFlush() {
        // Act
        entityManager.flush();
        Optional<MaterialPriceEntity> found = jpaRepository.findByUuid(testUuid);

        // Assert — verificamos solo el registro creado en este test
        assertThat(found).isPresent();
        assertThat(found.get().getTypeMaterial()).isEqualTo(testMaterial.getTypeMaterial());
    }

    @Test
    @DisplayName("Debe verificar que la consulta por tipo es case-sensitive")
    void testFindByTypeIsCaseSensitive() {
        // Usamos el nombre único generado en setUp
        String exactType = testMaterial.getTypeMaterial();
        String upperType = exactType.toUpperCase();
        String lowerType = exactType.toLowerCase();

        // Act
        Optional<MaterialPriceEntity> foundUppercase = jpaRepository.findByTypeMaterial(upperType);
        Optional<MaterialPriceEntity> foundLowercase = jpaRepository.findByTypeMaterial(lowerType);
        Optional<MaterialPriceEntity> foundCorrect  = jpaRepository.findByTypeMaterial(exactType);

        // Assert
        assertThat(foundUppercase).isEmpty();
        assertThat(foundLowercase).isEmpty();
        assertThat(foundCorrect).isPresent();
    }

    @Test
    @DisplayName("Debe manejar múltiples operaciones en una transacción")
    void testMultipleOperationsInTransaction() {
        // Arrange
        UUID uuid2 = UUID.randomUUID();
        UUID uuid3 = UUID.randomUUID();

        MaterialPriceEntity material2 = new MaterialPriceEntity();
        material2.setUuid(uuid2);
        material2.setTypeMaterial("Hierro_test_" + uuid2);
        material2.setDescription("Hierro corrugado");
        material2.setPrice(45000.0);

        MaterialPriceEntity material3 = new MaterialPriceEntity();
        material3.setUuid(uuid3);
        material3.setTypeMaterial("Vidrio_test_" + uuid3);
        material3.setDescription("Vidrio templado");
        material3.setPrice(120000.0);

        createdUuids.add(uuid2);
        createdUuids.add(uuid3);

        // Act
        jpaRepository.save(material2);
        jpaRepository.save(material3);
        entityManager.flush();

        // Assert — verificamos solo los 3 registros de este test
        List<UUID> savedUuids = jpaRepository.findAll().stream()
                .map(MaterialPriceEntity::getUuid)
                .toList();

        assertThat(savedUuids).contains(testUuid, uuid2, uuid3);

        Optional<MaterialPriceEntity> hierro = jpaRepository.findByUuid(uuid2);
        Optional<MaterialPriceEntity> vidrio = jpaRepository.findByUuid(uuid3);

        assertThat(hierro).isPresent();
        assertThat(vidrio).isPresent();
        assertThat(hierro.get().getTypeMaterial()).startsWith("Hierro_test_");
        assertThat(vidrio.get().getTypeMaterial()).startsWith("Vidrio_test_");
    }
}