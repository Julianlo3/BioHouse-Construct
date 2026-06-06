package co.biohouse.monolit.Web;

import com.fasterxml.jackson.databind.ObjectMapper;
import co.biohouse.monolit.aplication.ports.In.MaterialServicePort;
import co.biohouse.monolit.domain.model.MaterialPrice;
import co.biohouse.monolit.infraestructure.rest.controller.MaterialController;
import co.biohouse.monolit.infraestructure.rest.dto.MaterialPriceDTO;
import co.biohouse.monolit.infraestructure.rest.dto.MaterialPriceDTOResponse;
import co.biohouse.monolit.infraestructure.rest.mapper.MaterialPriceDtoMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.SecurityFilterAutoConfiguration;
import org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration;
import org.springframework.boot.autoconfigure.jdbc.DataSourceTransactionManagerAutoConfiguration;
import org.springframework.boot.autoconfigure.orm.jpa.HibernateJpaAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(
    controllers = MaterialController.class,
    excludeAutoConfiguration = {
        SecurityAutoConfiguration.class,
        SecurityFilterAutoConfiguration.class,
        DataSourceAutoConfiguration.class,
        DataSourceTransactionManagerAutoConfiguration.class,
        HibernateJpaAutoConfiguration.class
    }
)
@ContextConfiguration(classes = {MaterialController.class})
public class MaterialControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private MaterialServicePort materialServicePort;

    @MockitoBean
    private MaterialPriceDtoMapper materialPriceDtoMapper;

    private MaterialPriceDTO materialPriceDTO;
    private MaterialPriceDTOResponse materialPriceDTOResponse;
    private MaterialPrice materialPrice;
    private UUID testUUID;

    @BeforeEach
    public void setup() {
        testUUID = UUID.randomUUID();

        // Crear DTO de entrada
        materialPriceDTO = new MaterialPriceDTO();
        materialPriceDTO.setUuid(testUUID);
        materialPriceDTO.setTypeMaterial("Ladrillo");
        materialPriceDTO.setPrice(50000.0);

        // Crear DTO de respuesta
        materialPriceDTOResponse = new MaterialPriceDTOResponse();
        materialPriceDTOResponse.setUuid(testUUID);
        materialPriceDTOResponse.setTypeMaterial("Ladrillo");
        materialPriceDTOResponse.setPrice(50000.0);

        // Crear modelo de dominio
        materialPrice = new MaterialPrice();
        materialPrice.setUuid(testUUID);
        materialPrice.setTypeMaterial("Ladrillo");
        materialPrice.setPrice(50000.0);
    }

    // ============ Tests para validar que los endpoints existen ============

    @Test
    public void testCreateEndpointExists() throws Exception {
        // Arrange
        when(materialPriceDtoMapper.toDomain(any(MaterialPriceDTO.class))).thenReturn(materialPrice);
        when(materialServicePort.createPrice(any(MaterialPrice.class))).thenReturn(materialPrice);
        when(materialPriceDtoMapper.toDtoResponse(any(MaterialPrice.class))).thenReturn(materialPriceDTOResponse);

        // Act & Assert
        mockMvc.perform(post("/api/v1/materials")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(materialPriceDTO)))
                .andExpect(status().isOk())
                // FIX: campo correcto es "typeMaterial", no "type"
                .andExpect(jsonPath("$.uuid", is(testUUID.toString())))
                .andExpect(jsonPath("$.typeMaterial", is("Ladrillo")))
                .andExpect(jsonPath("$.price", is(50000.0)));

        verify(materialServicePort, times(1)).createPrice(any(MaterialPrice.class));
    }

    @Test
    public void testGetAllEndpointExists() throws Exception {
        // Arrange
        List<MaterialPrice> materialPrices = new ArrayList<>();
        materialPrices.add(materialPrice);

        MaterialPrice materialPrice2 = new MaterialPrice();
        materialPrice2.setUuid(UUID.randomUUID());
        materialPrice2.setTypeMaterial("Cemento");
        materialPrice2.setPrice(30000.0);
        materialPrices.add(materialPrice2);

        when(materialServicePort.getAllPrices()).thenReturn(materialPrices);
        when(materialPriceDtoMapper.toDtoResponse(materialPrice)).thenReturn(materialPriceDTOResponse);

        MaterialPriceDTOResponse response2 = new MaterialPriceDTOResponse();
        response2.setUuid(materialPrice2.getUuid());
        response2.setTypeMaterial("Cemento");
        response2.setPrice(30000.0);
        when(materialPriceDtoMapper.toDtoResponse(materialPrice2)).thenReturn(response2);

        // Act & Assert
        mockMvc.perform(get("/api/v1/materials")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                // FIX: campo correcto es "typeMaterial", no "type"
                .andExpect(jsonPath("$[0].typeMaterial", is("Ladrillo")))
                .andExpect(jsonPath("$[1].typeMaterial", is("Cemento")));

        verify(materialServicePort, times(1)).getAllPrices();
    }

    @Test
    public void testGetByTypeEndpointExists() throws Exception {
        // Arrange
        String type = "Ladrillo";
        when(materialServicePort.getPriceByType(type)).thenReturn(materialPrice);
        when(materialPriceDtoMapper.toDtoResponse(materialPrice)).thenReturn(materialPriceDTOResponse);

        // Act & Assert
        mockMvc.perform(get("/api/v1/materials/{type}", type)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                // FIX: campo correcto es "typeMaterial", no "type"
                .andExpect(jsonPath("$.typeMaterial", is("Ladrillo")))
                .andExpect(jsonPath("$.price", is(50000.0)));

        verify(materialServicePort, times(1)).getPriceByType(type);
    }

    @Test
    public void testUpdateEndpointExists() throws Exception {
        // Arrange
        when(materialPriceDtoMapper.toDomain(any(MaterialPriceDTO.class))).thenReturn(materialPrice);
        when(materialServicePort.updatePrice(any(MaterialPrice.class))).thenReturn(materialPrice);
        when(materialPriceDtoMapper.toDtoResponse(any(MaterialPrice.class))).thenReturn(materialPriceDTOResponse);

        // Act & Assert
        mockMvc.perform(put("/api/v1/materials/{uuid}", testUUID)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(materialPriceDTO)))
                .andExpect(status().isOk())
                // FIX: campo correcto es "typeMaterial", no "type"
                .andExpect(jsonPath("$.typeMaterial", is("Ladrillo")));

        verify(materialServicePort, times(1)).updatePrice(any(MaterialPrice.class));
    }

    @Test
    public void testDeleteEndpointExists() throws Exception {
        // Arrange
        doNothing().when(materialServicePort).deletePrice(testUUID);

        // Act & Assert
        mockMvc.perform(delete("/api/v1/materials/{uuid}", testUUID)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());

        verify(materialServicePort, times(1)).deletePrice(testUUID);
    }

    // ============ Tests para validar códigos de respuesta HTTP ============

    @Test
    public void testCreateReturnsStatus200() throws Exception {
        // Arrange
        when(materialPriceDtoMapper.toDomain(any(MaterialPriceDTO.class))).thenReturn(materialPrice);
        when(materialServicePort.createPrice(any(MaterialPrice.class))).thenReturn(materialPrice);
        when(materialPriceDtoMapper.toDtoResponse(any(MaterialPrice.class))).thenReturn(materialPriceDTOResponse);

        // Act & Assert
        mockMvc.perform(post("/api/v1/materials")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(materialPriceDTO)))
                .andExpect(status().isOk());
    }

    @Test
    public void testGetAllReturnsStatus200() throws Exception {
        // Arrange
        when(materialServicePort.getAllPrices()).thenReturn(new ArrayList<>());

        // Act & Assert
        mockMvc.perform(get("/api/v1/materials")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());
    }

    @Test
    public void testGetByTypeReturnsStatus200() throws Exception {
        // Arrange
        when(materialServicePort.getPriceByType("Ladrillo")).thenReturn(materialPrice);
        when(materialPriceDtoMapper.toDtoResponse(materialPrice)).thenReturn(materialPriceDTOResponse);

        // Act & Assert
        mockMvc.perform(get("/api/v1/materials/{type}", "Ladrillo")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());
    }

    @Test
    public void testUpdateReturnsStatus200() throws Exception {
        // Arrange
        when(materialPriceDtoMapper.toDomain(any(MaterialPriceDTO.class))).thenReturn(materialPrice);
        when(materialServicePort.updatePrice(any(MaterialPrice.class))).thenReturn(materialPrice);
        when(materialPriceDtoMapper.toDtoResponse(any(MaterialPrice.class))).thenReturn(materialPriceDTOResponse);

        // Act & Assert
        mockMvc.perform(put("/api/v1/materials/{uuid}", testUUID)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(materialPriceDTO)))
                .andExpect(status().isOk());
    }

    @Test
    public void testDeleteReturnsStatus200() throws Exception {
        // Arrange
        doNothing().when(materialServicePort).deletePrice(testUUID);

        // Act & Assert
        mockMvc.perform(delete("/api/v1/materials/{uuid}", testUUID)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());
    }

    // ============ Tests para validar contenido de respuesta ============

    @Test
    public void testCreateResponseContainsCorrectData() throws Exception {
        // Arrange
        when(materialPriceDtoMapper.toDomain(any(MaterialPriceDTO.class))).thenReturn(materialPrice);
        when(materialServicePort.createPrice(any(MaterialPrice.class))).thenReturn(materialPrice);
        when(materialPriceDtoMapper.toDtoResponse(any(MaterialPrice.class))).thenReturn(materialPriceDTOResponse);

        // Act & Assert
        mockMvc.perform(post("/api/v1/materials")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(materialPriceDTO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.uuid", notNullValue()))
                // FIX: campo correcto es "typeMaterial", no "type"
                .andExpect(jsonPath("$.typeMaterial", notNullValue()))
                .andExpect(jsonPath("$.price", notNullValue()));
                // FIX: eliminado jsonPath("$.unit") — el campo no existe en MaterialPriceDTOResponse
    }

    @Test
    public void testGetByTypeResponseHasCorrectType() throws Exception {
        // Arrange
        when(materialServicePort.getPriceByType("Ladrillo")).thenReturn(materialPrice);
        when(materialPriceDtoMapper.toDtoResponse(materialPrice)).thenReturn(materialPriceDTOResponse);

        // Act & Assert
        mockMvc.perform(get("/api/v1/materials/{type}", "Ladrillo")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                // FIX: campo correcto es "typeMaterial", no "type"
                .andExpect(jsonPath("$.typeMaterial", is("Ladrillo")));
    }

    @Test
    public void testEndpointPathsAreCorrect() throws Exception {
        // Este test valida que todos los endpoints están mapeados correctamente

        // POST /api/v1/materials
        when(materialPriceDtoMapper.toDomain(any(MaterialPriceDTO.class))).thenReturn(materialPrice);
        when(materialServicePort.createPrice(any(MaterialPrice.class))).thenReturn(materialPrice);
        when(materialPriceDtoMapper.toDtoResponse(any(MaterialPrice.class))).thenReturn(materialPriceDTOResponse);

        mockMvc.perform(post("/api/v1/materials")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(materialPriceDTO)))
                .andExpect(status().isOk());

        // GET /api/v1/materials
        when(materialServicePort.getAllPrices()).thenReturn(new ArrayList<>());
        mockMvc.perform(get("/api/v1/materials"))
                .andExpect(status().isOk());

        // GET /api/v1/materials/{type}
        when(materialServicePort.getPriceByType("Ladrillo")).thenReturn(materialPrice);
        when(materialPriceDtoMapper.toDtoResponse(materialPrice)).thenReturn(materialPriceDTOResponse);
        mockMvc.perform(get("/api/v1/materials/Ladrillo"))
                .andExpect(status().isOk());

        // PUT /api/v1/materials/{uuid}
        mockMvc.perform(put("/api/v1/materials/{uuid}", testUUID)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(materialPriceDTO)))
                .andExpect(status().isOk());

        // DELETE /api/v1/materials/{uuid}
        doNothing().when(materialServicePort).deletePrice(testUUID);
        mockMvc.perform(delete("/api/v1/materials/{uuid}", testUUID))
                .andExpect(status().isOk());
    }
}