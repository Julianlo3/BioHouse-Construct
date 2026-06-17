package co.biohouse.monolit;

import co.biohouse.monolit.aplication.ports.Out.PriceModelPort;
import co.biohouse.monolit.domain.model.MaterialPrice;
import co.biohouse.monolit.domain.model.Price;
import co.biohouse.monolit.domain.service.MaterialPriceService;
import co.biohouse.monolit.domain.service.PriceService;
import co.biohouse.monolit.infraestructure.rest.dto.PriceRequest;
import co.biohouse.monolit.infraestructure.rest.dto.PriceResponse;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.UUID;

import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;

@ExtendWith(MockitoExtension.class)
public class PriceServiceTest {

    @Mock
    private MaterialPriceService materialPriceService;

    @Mock
    private PriceModelPort priceModelPort;

    @InjectMocks
    private PriceService priceService;

    private PriceRequest priceRequest;
    private MaterialPrice materialPrice;
    private Price savedPrice;
    private LocalDateTime testDateTime;

    // Configuración común para las pruebas
    @BeforeEach
    public void setup() {
        testDateTime = LocalDateTime.now();

        // Crear datos de prueba para PriceRequest
        priceRequest = new PriceRequest();
        priceRequest.setIdClient(1);
        priceRequest.setIdModel(1);
        priceRequest.setAreas(new float[]{50.0f, 75.5f, 60.0f});

        // Crear datos de prueba para MaterialPrice (precio por área)
        materialPrice = new MaterialPrice(
                UUID.randomUUID(),
                "area",
                "Precio por metro cuadrado",
                5000.0,
                testDateTime,
                testDateTime
        );

        // Crear datos de prueba para Price guardado
        savedPrice = new Price(
                1,
                1,
                1,
                new float[]{50.0f, 75.5f, 60.0f},
                892500.0f,
                "Pendiente",
                testDateTime,
                testDateTime
        );
    }

    // Prueba para generar un precio exitosamente
    @Test
    public void testGeneratePrice_Success() {
        // Arrange

        when(materialPriceService.getPriceByType("area")).thenReturn(materialPrice);
        when(priceModelPort.savePrice(any(Price.class))).thenReturn(savedPrice);

        // Act
        PriceResponse result = priceService.generatePrice(priceRequest);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.getIdClient());
        assertEquals(1, result.getIdModel());
        assertEquals(savedPrice.getPrice(), result.getPriceTotal());
        verify(materialPriceService, times(1)).getPriceByType("area");
        verify(priceModelPort, times(1)).savePrice(any(Price.class));
    }

    // Prueba para generar un precio cuando el material no se encuentra
    @Test
    public void testGeneratePrice_Error() {
        // Arrange
        when(materialPriceService.getPriceByType("area")).thenThrow(new RuntimeException("Material no encontrado"));

        // Act & Assert
        assertThrows(RuntimeException.class, () -> {
            priceService.generatePrice(priceRequest);
        });
        verify(materialPriceService, times(1)).getPriceByType("area");
        verify(priceModelPort, never()).savePrice(any(Price.class));
    }

    // Prueba para areas
    @Test
    public void testGeneratePrice_AreaCalculation() {
        // Arrange
        float[] areas = new float[]{100.0f, 200.0f};
        priceRequest.setAreas(areas);

        when(materialPriceService.getPriceByType("area")).thenReturn(materialPrice);
        when(priceModelPort.savePrice(any(Price.class))).thenReturn(savedPrice);

        // Act
        PriceResponse result = priceService.generatePrice(priceRequest);

        // Assert
        assertNotNull(result);
        verify(materialPriceService, times(1)).getPriceByType("area");
        verify(priceModelPort, times(1)).savePrice(any(Price.class));
    }

    // Prueba para generar un precio con áreas nulas
    @Test
    public void testGeneratePrice_WithNullAreas() {
        // Arrange
        priceRequest.setAreas(null);

        when(materialPriceService.getPriceByType("area")).thenReturn(materialPrice);
        when(priceModelPort.savePrice(any(Price.class))).thenReturn(savedPrice);

        // Act
        PriceResponse result = priceService.generatePrice(priceRequest);

        // Assert
        assertNotNull(result);
        verify(materialPriceService, times(1)).getPriceByType("area");
        verify(priceModelPort, times(1)).savePrice(any(Price.class));
    }
}
