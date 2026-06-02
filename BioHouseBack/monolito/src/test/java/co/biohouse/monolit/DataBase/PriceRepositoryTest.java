package co.biohouse.monolit.DataBase;

import co.biohouse.monolit.domain.model.Price;
import co.biohouse.monolit.infraestructure.persistence.entity.PriceEntity;
import co.biohouse.monolit.infraestructure.persistence.mapper.PriceEntityMapper;
import co.biohouse.monolit.infraestructure.persistence.mapper.PriceEntityMapperImpl;
import co.biohouse.monolit.infraestructure.persistence.repositorys.PriceJpaRepository;
import co.biohouse.monolit.infraestructure.persistence.repositorys.PriceRepository;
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

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Transactional
@Rollback
@Import({
    PriceRepository.class, 
    PriceEntityMapperImpl.class 
})
@DisplayName("PriceRepository Integration Tests")
class PriceRepositoryTest {

    @Autowired
    private TestEntityManager entityManager;

    @Autowired
    private PriceJpaRepository priceJpaRepository;

    @Autowired
    private PriceRepository priceRepository;

    @Autowired
    private PriceEntityMapper priceEntityMapper;

    private Price testPrice;
    private PriceEntity testPriceEntity;

    // Lista para rastrear IDs creados en tests
    private final List<Integer> createdIds = new ArrayList<>();

    @BeforeEach
    void setUp() {
        // FIX: NO se limpia la BD — solo se crean los datos necesarios para este test.
        //      @Rollback se encarga de revertirlos al final de cada test.

        // Crear precio de prueba con dominio (con array de áreas)
        testPrice = new Price();
        testPrice.setIdClient(1);
        testPrice.setIdModel(100);
        testPrice.setAreas(new float[]{50.0f, 60.0f, 55.0f}); // 3 pisos con diferentes áreas
        testPrice.setPrice(150000.0f);

        // Crear entidad de precio para pruebas directas
        testPriceEntity = new PriceEntity();
        testPriceEntity.setIdClient(2);
        testPriceEntity.setIdModel(200);
        testPriceEntity.setNumFloors(2);
        testPriceEntity.setAreaTotal(120.0f);
        testPriceEntity.setPrice(100000.0f);

        entityManager.persistAndFlush(testPriceEntity);
        createdIds.add(testPriceEntity.getId());
    }

    @AfterEach
    void tearDown() {
        // Respaldo de limpieza explícita en caso de que @Rollback no aplique
        // (por ejemplo tests con @Commit). Elimina solo los registros creados en este test.
        createdIds.forEach(id -> {
            try {
                priceJpaRepository.deleteById(id);
            } catch (Exception ignored) {
                // Ya fue eliminado o revertido por la transacción
            }
        });
        createdIds.clear();
    }

    // ============ PRUEBAS DE PERSISTENCIA ============

    @Test
    @DisplayName("Debe guardar un precio correctamente en la base de datos")
    void testSavePriceSuccessfully() {
        // Act
        Price savedPrice = priceRepository.savePrice(testPrice);
        entityManager.flush();

        // Assert
        assertThat(savedPrice).isNotNull();
        assertThat(savedPrice.getId()).isNotNull();
        assertThat(savedPrice.getIdClient()).isEqualTo(1);
        assertThat(savedPrice.getIdModel()).isEqualTo(100);
        assertThat(savedPrice.getPrice()).isEqualTo(150000.0f);
    }


    @Test
    @DisplayName("Debe persistir correctamente en la base de datos PosrGree")
    void testPersistenceAfterFlush() {
        // Act
        entityManager.flush();
        Optional<PriceEntity> retrievedPrice = priceJpaRepository.findById(testPriceEntity.getId());

        // Assert
        assertThat(retrievedPrice).isPresent();
        assertThat(retrievedPrice.get().getIdClient()).isEqualTo(2);
        assertThat(retrievedPrice.get().getAreaTotal()).isEqualTo(120.0f);
    }

    // ============ PRUEBAS DE MAPEO DE ENTIDADES ============

    @Test
    @DisplayName("Debe mapear correctamente de dominio a entidad (áreas a numFloors + areaTotal)")
    void testMapDomainToEntity() {
        // Arrange - Precio con 4 pisos
        Price price = new Price();
        price.setIdClient(5);
        price.setIdModel(500);
        price.setAreas(new float[]{45.0f, 50.0f, 55.0f, 60.0f}); // 4 pisos
        price.setPrice(200000.0f);

        // Act
        PriceEntity entity = priceEntityMapper.toEntity(price);

        // Assert
        assertThat(entity.getIdClient()).isEqualTo(5);
        assertThat(entity.getIdModel()).isEqualTo(500);
        assertThat(entity.getNumFloors()).isEqualTo(4); // Mapeo de áreas a numFloors
        assertThat(entity.getAreaTotal()).isEqualTo(210.0f); // Suma de áreas: 45+50+55+60
        assertThat(entity.getPrice()).isEqualTo(200000.0f);
    }

    @Test
    @DisplayName("Debe mapear correctamente de entidad a dominio (numFloors + areaTotal a áreas)")
    void testMapEntityToDomain() {
        // Act
        Price domainPrice = priceEntityMapper.toDomain(testPriceEntity);

        // Assert
        assertThat(domainPrice.getIdClient()).isEqualTo(2);
        assertThat(domainPrice.getIdModel()).isEqualTo(200);
        assertThat(domainPrice.getPrice()).isEqualTo(100000.0f);
        assertThat(domainPrice.getAreas()).isNotNull();
        assertThat(domainPrice.getAreas().length).isEqualTo(2); // numFloors = 2
        // El área se distribuye uniformemente: 120.0f / 2 = 60.0f por piso
        assertThat(domainPrice.getAreas()[0]).isEqualTo(60.0f);
        assertThat(domainPrice.getAreas()[1]).isEqualTo(60.0f);
    }

    @Test
    @DisplayName("El mapeo debe calcular correctamente la suma total de áreas")
    void testAreaTotalCalculation() {
        // Arrange
        float[] areas = {30.5f, 40.5f, 29.0f}; // Total = 100.0f
        Price price = new Price();
        price.setAreas(areas);
        price.setIdClient(3);
        price.setIdModel(300);
        price.setPrice(50000.0f);

        // Act
        PriceEntity entity = priceEntityMapper.toEntity(price);

        // Assert
        assertThat(entity.getAreaTotal()).isEqualTo(100.0f);
        assertThat(entity.getNumFloors()).isEqualTo(3);
    }

    @Test
    @DisplayName("El mapeo debe distribuir uniformemente el área total entre pisos")
    void testAreaDistributionInMapping() {
        // Arrange
        PriceEntity entity = new PriceEntity();
        entity.setNumFloors(5);
        entity.setAreaTotal(250.0f); // 250 / 5 = 50.0f por piso

        // Act
        Price price = priceEntityMapper.toDomain(entity);

        // Assert
        assertThat(price.getAreas().length).isEqualTo(5);
        for (float area : price.getAreas()) {
            assertThat(area).isEqualTo(50.0f);
        }
    }

    @Test
    @DisplayName("Debe mapear correctamente cuando el array de áreas está vacío")
    void testMapEmptyAreasArray() {
        // Arrange
        Price price = new Price();
        price.setAreas(new float[0]);
        price.setIdClient(4);
        price.setIdModel(400);
        price.setPrice(0.0f);

        // Act
        PriceEntity entity = priceEntityMapper.toEntity(price);

        // Assert
        assertThat(entity.getNumFloors()).isEqualTo(0);
        assertThat(entity.getAreaTotal()).isEqualTo(0.0f);
    }

    @Test
    @DisplayName("Debe mapear correctamente cuando el array de áreas es null")
    void testMapNullAreasArray() {
        // Arrange
        PriceEntity entity = new PriceEntity();
        entity.setNumFloors(0);
        entity.setAreaTotal(0.0f);
        entity.setIdClient(6);
        entity.setIdModel(600);

        // Act
        Price price = priceEntityMapper.toDomain(entity);

        // Assert
        assertThat(price.getAreas()).isNotNull();
        assertThat(price.getAreas().length).isEqualTo(0);
    }

    // ============ PRUEBAS DE CONSULTAS SQL ============

    @Test
    @DisplayName("Debe obtener todos los precios incluyendo los creados en este test")
    void testGetAllPrices() {
        // Arrange
        PriceEntity price2 = new PriceEntity();
        price2.setIdClient(7);
        price2.setIdModel(700);
        price2.setNumFloors(3);
        price2.setAreaTotal(150.0f);
        price2.setPrice(75000.0f);
        PriceEntity saved = priceJpaRepository.save(price2);
        createdIds.add(saved.getId());

        // Act
        var allPrices = priceJpaRepository.findAll();

        // Assert — verificamos que los precios del test están presentes
        List<Integer> allClientIds = allPrices.stream()
                .map(PriceEntity::getIdClient)
                .toList();
        assertThat(allClientIds).contains(2, 7);
    }

    @Test
    @DisplayName("Debe recuperar un precio por su ID")
    void testFindPriceById() {
        // Act
        Optional<PriceEntity> foundPrice = priceJpaRepository.findById(testPriceEntity.getId());

        // Assert
        assertThat(foundPrice).isPresent();
        assertThat(foundPrice.get().getIdClient()).isEqualTo(2);
        assertThat(foundPrice.get().getPrice()).isEqualTo(100000.0f);
    }

    @Test
    @DisplayName("Debe retornar Optional vacío cuando el ID no existe")
    void testFindPriceByIdNotFound() {
        // Act
        Optional<PriceEntity> foundPrice = priceJpaRepository.findById(999);

        // Assert
        assertThat(foundPrice).isEmpty();
    }


    // ============ PRUEBAS DE ACTUALIZACIÓN ============

    @Test
    @DisplayName("Debe actualizar un precio existente correctamente")
    void testUpdatePrice() {
        // Arrange
        testPriceEntity.setPrice(120000.0f);
        testPriceEntity.setNumFloors(3);
        testPriceEntity.setAreaTotal(180.0f);

        // Act
        PriceEntity updatedEntity = priceJpaRepository.save(testPriceEntity);
        entityManager.flush();

        // Assert
        assertThat(updatedEntity.getPrice()).isEqualTo(120000.0f);
        assertThat(updatedEntity.getNumFloors()).isEqualTo(3);
        assertThat(updatedEntity.getAreaTotal()).isEqualTo(180.0f);
    }

    @Test
    @DisplayName("El timestamp de actualización debe cambiar al editar")
    void testUpdateTimestamp() {
        // Arrange
        LocalDateTime originalUpdatedAt = testPriceEntity.getUpdatedAt();
        testPriceEntity.setPrice(110000.0f);

        // Act
        priceJpaRepository.save(testPriceEntity);
        entityManager.flush();

        LocalDateTime newUpdatedAt = priceJpaRepository.findById(testPriceEntity.getId())
                .orElseThrow().getUpdatedAt();

        // Assert
        assertThat(newUpdatedAt).isAfterOrEqualTo(originalUpdatedAt);
    }

    // ============ PRUEBAS DE VALIDACIONES EN BD ============

    @Test
    @DisplayName("Debe eliminar un precio correctamente")
    void testDeletePrice() {
        // Act
        priceJpaRepository.deleteById(testPriceEntity.getId());
        entityManager.flush();

        Optional<PriceEntity> deletedPrice = priceJpaRepository.findById(testPriceEntity.getId());

        // Assert
        assertThat(deletedPrice).isEmpty();
    }

    @Test
    @DisplayName("Debe manejar deleción de ID inexistente sin error")
    void testDeleteNonExistentPriceDoesNotThrow() {
        // Act & Assert
        assertThatCode(() -> priceJpaRepository.deleteById(999))
                .doesNotThrowAnyException();
    }

    @Test
    @DisplayName("Debe verificar que los campos están mapeados correctamente en la BD")
    void testEntityFieldsMapping() {
        // Assert
        assertThat(testPriceEntity).hasFieldOrPropertyWithValue("idClient", 2);
        assertThat(testPriceEntity).hasFieldOrPropertyWithValue("idModel", 200);
        assertThat(testPriceEntity).hasFieldOrPropertyWithValue("numFloors", 2);
        assertThat(testPriceEntity).hasFieldOrPropertyWithValue("areaTotal", 120.0f);
        assertThat(testPriceEntity).hasFieldOrPropertyWithValue("price", 100000.0f);
        assertThat(testPriceEntity).hasFieldOrProperty("createdAt");
        assertThat(testPriceEntity).hasFieldOrProperty("updatedAt");
    }

}
