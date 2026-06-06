package co.biohouse.monolit.Web;

import com.fasterxml.jackson.databind.ObjectMapper;
import co.biohouse.monolit.aplication.ports.In.ModelPricePort;
import co.biohouse.monolit.infraestructure.rest.controller.PriceController;
import co.biohouse.monolit.infraestructure.rest.dto.PriceRequest;
import co.biohouse.monolit.infraestructure.rest.dto.PriceResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration;
import org.springframework.boot.autoconfigure.jdbc.DataSourceTransactionManagerAutoConfiguration;
import org.springframework.boot.autoconfigure.orm.jpa.HibernateJpaAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.SecurityFilterAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.notNullValue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(
        controllers = PriceController.class,
        excludeAutoConfiguration = {
                SecurityAutoConfiguration.class,
                SecurityFilterAutoConfiguration.class,
                DataSourceAutoConfiguration.class,
                DataSourceTransactionManagerAutoConfiguration.class,
                HibernateJpaAutoConfiguration.class
        }
)
@ContextConfiguration(classes = {PriceController.class})
public class PriceControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private ModelPricePort modelPricePort;

    private PriceRequest priceRequest;
    private PriceResponse priceResponse;

    @BeforeEach
    public void setup() {
        // Request de entrada
        priceRequest = new PriceRequest();
        priceRequest.setIdClient(1);
        priceRequest.setIdModel(2);
        priceRequest.setAreas(new float[]{10.5f, 20.0f, 15.3f});

        // Response esperado
        priceResponse = new PriceResponse();
        priceResponse.setIdPrice(100);
        priceResponse.setIdClient(1);
        priceResponse.setIdModel(2);
        priceResponse.setPriceTotal(450000.0f);
        priceResponse.setAreas(new float[]{10.5f, 20.0f, 15.3f});
    }

    // ============ Tests de existencia de endpoints ============

    @Test
    public void testGeneratePriceEndpointExists() throws Exception {
        // Arrange
        when(modelPricePort.generatePrice(any(PriceRequest.class))).thenReturn(priceResponse);

        // Act & Assert
        mockMvc.perform(post("/api/v1/models/price")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(priceRequest)))
                .andExpect(status().isCreated());

        verify(modelPricePort, times(1)).generatePrice(any(PriceRequest.class));
    }

    // ============ Tests de códigos de respuesta HTTP ============

    @Test
    public void testGeneratePriceReturnsStatus201() throws Exception {
        // Arrange
        when(modelPricePort.generatePrice(any(PriceRequest.class))).thenReturn(priceResponse);

        // Act & Assert — el controlador usa HttpStatus.CREATED (201), no 200
        mockMvc.perform(post("/api/v1/models/price")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(priceRequest)))
                .andExpect(status().isCreated());
    }

    @Test
    public void testGeneratePriceReturns405WhenMethodIsGet() throws Exception {
        // Act & Assert — GET no está mapeado en este controlador
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .get("/api/v1/models/price")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isMethodNotAllowed());
    }

    @Test
    public void testGeneratePriceReturns415WhenContentTypeIsNotJson() throws Exception {
        // Act & Assert — sin Content-Type application/json debe rechazar
        mockMvc.perform(post("/api/v1/models/price")
                        .contentType(MediaType.TEXT_PLAIN)
                        .content("datos no válidos"))
                .andExpect(status().isUnsupportedMediaType());
    }

    // ============ Tests de contenido de respuesta ============

    @Test
    public void testGeneratePriceResponseContainsCorrectData() throws Exception {
        // Arrange
        when(modelPricePort.generatePrice(any(PriceRequest.class))).thenReturn(priceResponse);

        // Act & Assert
        mockMvc.perform(post("/api/v1/models/price")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(priceRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idPrice", notNullValue()))
                .andExpect(jsonPath("$.idClient", notNullValue()))
                .andExpect(jsonPath("$.idModel", notNullValue()))
                .andExpect(jsonPath("$.priceTotal", notNullValue()))
                .andExpect(jsonPath("$.areas", notNullValue()));
    }

    @Test
    public void testGeneratePriceResponseValuesMatchInput() throws Exception {
        // Arrange
        when(modelPricePort.generatePrice(any(PriceRequest.class))).thenReturn(priceResponse);

        // Act & Assert
        mockMvc.perform(post("/api/v1/models/price")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(priceRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idPrice").value(100))
                .andExpect(jsonPath("$.idClient").value(1))
                .andExpect(jsonPath("$.idModel").value(2))
                .andExpect(jsonPath("$.priceTotal").value(450000.0f));
    }

    @Test
    public void testGeneratePriceDelegatesToPort() throws Exception {
        // Verifica que el controlador delega correctamente al puerto sin lógica propia
        when(modelPricePort.generatePrice(any(PriceRequest.class))).thenReturn(priceResponse);

        mockMvc.perform(post("/api/v1/models/price")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(priceRequest)))
                .andExpect(status().isCreated());

        // El puerto debe ser invocado exactamente una vez
        verify(modelPricePort, times(1)).generatePrice(any(PriceRequest.class));
        verifyNoMoreInteractions(modelPricePort);
    }
}