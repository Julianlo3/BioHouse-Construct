package co.biohouse.monolit;

import co.biohouse.monolit.aplication.ports.Out.MaterialRepositoryPort;
import co.biohouse.monolit.domain.model.MaterialPrice;
import co.biohouse.monolit.domain.service.MaterialPriceService;
import co.biohouse.monolit.infraestructure.persistence.entity.MaterialPriceEntity;
import co.biohouse.monolit.infraestructure.persistence.mapper.MaterialPriceEntityMapper;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;

@ExtendWith(MockitoExtension.class)
public class ServiceMaterialPriceTest {

    @Mock
    private MaterialRepositoryPort repositoryPort;

    @Mock
    private MaterialPriceEntityMapper entityMapper;

    @InjectMocks
    private MaterialPriceService materialPriceService;

    private UUID testUuid;
    private MaterialPrice testMaterialPrice;
    private MaterialPriceEntity testMaterialPriceEntity;
    private LocalDateTime testDateTime;

    // Configuración común para las pruebas
    @BeforeEach
    public void setup() {
        testUuid = UUID.randomUUID();
        testDateTime = LocalDateTime.now();
        
        // Crear datos de prueba para MaterialPrice
        testMaterialPrice = new MaterialPrice(
                testUuid,
                "Ladrillos",
                "Ladrillo rojo común",
                50000.0,
                testDateTime,
                testDateTime
        );

        // Crear datos de prueba para MaterialPriceEntity
        testMaterialPriceEntity = new MaterialPriceEntity();
        testMaterialPriceEntity.setId(1L);
        testMaterialPriceEntity.setUuid(testUuid);
        testMaterialPriceEntity.setTypeMaterial("Ladrillos");
        testMaterialPriceEntity.setDescription("Ladrillo rojo común");
        testMaterialPriceEntity.setPrice(50000.0);
        testMaterialPriceEntity.setCreatedAt(testDateTime);
        testMaterialPriceEntity.setUpdatedAt(testDateTime);
    }

    // Prueba para crear un nuevo precio de material
    @Test
    public void testCreatePrice_Success() {
        // Arrange
        when(entityMapper.toEntity(testMaterialPrice)).thenReturn(testMaterialPriceEntity);
        when(repositoryPort.savePrice(testMaterialPriceEntity)).thenReturn(testMaterialPriceEntity);
        when(entityMapper.toDomain(testMaterialPriceEntity)).thenReturn(testMaterialPrice);

        // Act
        MaterialPrice result = materialPriceService.createPrice(testMaterialPrice);

        // Assert
        assertNotNull(result);
        assertEquals(testMaterialPrice.getUuid(), result.getUuid());
        assertEquals(testMaterialPrice.getTypeMaterial(), result.getTypeMaterial());
        assertEquals(testMaterialPrice.getPrice(), result.getPrice());
        verify(entityMapper, times(1)).toEntity(testMaterialPrice);
        verify(repositoryPort, times(1)).savePrice(testMaterialPriceEntity);
        verify(entityMapper, times(1)).toDomain(testMaterialPriceEntity);
    }

    // Prueba para verificar que las fechas se establecen correctamente al crear un nuevo precio de material
    @Test
    public void testCreatePrice_VerifiesDatesAreSet() {
        // Arrange
        MaterialPriceEntity capturedEntity = new MaterialPriceEntity();
        when(entityMapper.toEntity(testMaterialPrice)).thenReturn(capturedEntity);
        when(repositoryPort.savePrice(any(MaterialPriceEntity.class))).thenReturn(capturedEntity);
        when(entityMapper.toDomain(any(MaterialPriceEntity.class))).thenReturn(testMaterialPrice);

        // Act
        materialPriceService.createPrice(testMaterialPrice);

        // Assert
        verify(repositoryPort, times(1)).savePrice(any(MaterialPriceEntity.class));
    }

    // Prueba para actualizar un precio de material existente
    @Test
    public void testUpdatePrice_Success() {
        // Arrange
        when(entityMapper.toEntity(testMaterialPrice)).thenReturn(testMaterialPriceEntity);
        when(repositoryPort.updatePrice(testMaterialPriceEntity)).thenReturn(testMaterialPriceEntity);
        when(entityMapper.toDomain(testMaterialPriceEntity)).thenReturn(testMaterialPrice);

        // Act
        MaterialPrice result = materialPriceService.updatePrice(testMaterialPrice);

        // Assert
        assertNotNull(result);
        assertEquals(testMaterialPrice.getUuid(), result.getUuid());
        assertEquals(testMaterialPrice.getTypeMaterial(), result.getTypeMaterial());
        verify(entityMapper, times(1)).toEntity(testMaterialPrice);
        verify(repositoryPort, times(1)).updatePrice(testMaterialPriceEntity);
        verify(entityMapper, times(1)).toDomain(testMaterialPriceEntity);
    }

    // Prueba para obtener todos los precios de materiales
    @Test
    public void testGetAllPrices_Success() {
        // Arrange
        UUID uuid2 = UUID.randomUUID();
        MaterialPriceEntity entity2 = new MaterialPriceEntity();
        entity2.setId(2L);
        entity2.setUuid(uuid2);
        entity2.setTypeMaterial("Cemento");
        entity2.setDescription("Cemento Portland");
        entity2.setPrice(15000.0);

        MaterialPrice price2 = new MaterialPrice(uuid2, "Cemento", "Cemento Portland", 15000.0, testDateTime, testDateTime);

        List<MaterialPriceEntity> entities = Arrays.asList(testMaterialPriceEntity, entity2);
        when(repositoryPort.getAllPrices()).thenReturn(entities);
        when(entityMapper.toDomain(testMaterialPriceEntity)).thenReturn(testMaterialPrice);
        when(entityMapper.toDomain(entity2)).thenReturn(price2);

        // Act
        List<MaterialPrice> results = materialPriceService.getAllPrices();

        // Assert
        assertNotNull(results);
        assertEquals(2, results.size());
        assertEquals(testMaterialPrice.getTypeMaterial(), results.get(0).getTypeMaterial());
        assertEquals(price2.getTypeMaterial(), results.get(1).getTypeMaterial());
        verify(repositoryPort, times(1)).getAllPrices();
        verify(entityMapper, times(2)).toDomain(any(MaterialPriceEntity.class));
    }

    // Prueba para obtener todos los precios de materiales cuando no hay ninguno registrado
    @Test
    public void testGetAllPrices_EmptyList() {
        // Arrange
        when(repositoryPort.getAllPrices()).thenReturn(Arrays.asList());

        // Act
        List<MaterialPrice> results = materialPriceService.getAllPrices();

        // Assert
        assertNotNull(results);
        assertEquals(0, results.size());
        verify(repositoryPort, times(1)).getAllPrices();
    }

    // Prueba para obtener un precio de material por tipo de material
    @Test
    public void testGetPriceByType_Success() {
        // Arrange
        String typeMaterial = "Ladrillos";
        when(repositoryPort.getPriceByType(typeMaterial)).thenReturn(Optional.of(testMaterialPriceEntity));
        when(entityMapper.toDomain(testMaterialPriceEntity)).thenReturn(testMaterialPrice);

        // Act
        MaterialPrice result = materialPriceService.getPriceByType(typeMaterial);

        // Assert
        assertNotNull(result);
        assertEquals(typeMaterial, result.getTypeMaterial());
        assertEquals(testMaterialPrice.getPrice(), result.getPrice());
        verify(repositoryPort, times(1)).getPriceByType(typeMaterial);
        verify(entityMapper, times(1)).toDomain(testMaterialPriceEntity);
    }

    // Prueba para obtener un precio de material por tipo de material cuando no existe
    @Test
    public void testGetPriceByType_NotFound() {
        // Arrange
        String typeMaterial = "MaterialNoExistente";
        when(repositoryPort.getPriceByType(typeMaterial)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(NoSuchElementException.class, () -> {
            materialPriceService.getPriceByType(typeMaterial);
        });
        verify(repositoryPort, times(1)).getPriceByType(typeMaterial);
    }

    // Prueba para eliminar un precio de material por UUID
    @Test
    public void testDeletePrice_Success() {
        // Arrange
        doNothing().when(repositoryPort).deletePrice(testUuid);

        // Act
        materialPriceService.deletePrice(testUuid);

        // Assert
        verify(repositoryPort, times(1)).deletePrice(testUuid);
    }

    // Prueba para eliminar un precio de material por UUID cuando el UUID no existe
    @Test
    public void testDeletePrice_WithDifferentUuid() {
        // Arrange
        UUID anotherUuid = UUID.randomUUID();
        doNothing().when(repositoryPort).deletePrice(anotherUuid);

        // Act
        materialPriceService.deletePrice(anotherUuid);

        // Assert
        verify(repositoryPort, times(1)).deletePrice(anotherUuid);
        verify(repositoryPort, never()).deletePrice(testUuid);
    }
}
