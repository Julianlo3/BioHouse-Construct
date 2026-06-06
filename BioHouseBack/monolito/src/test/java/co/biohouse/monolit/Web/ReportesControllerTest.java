package co.biohouse.monolit.Web;

import com.fasterxml.jackson.databind.ObjectMapper;
import co.biohouse.monolit.aplication.ports.Out.Model3DRepositoryPort;
import co.biohouse.monolit.infraestructure.rest.controller.ReportesController;
import co.biohouse.monolit.infraestructure.rest.dto.ProyectosStatsDTO;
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

import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.notNullValue;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(
        controllers = ReportesController.class,
        excludeAutoConfiguration = {
                SecurityAutoConfiguration.class,
                SecurityFilterAutoConfiguration.class,
                DataSourceAutoConfiguration.class,
                DataSourceTransactionManagerAutoConfiguration.class,
                HibernateJpaAutoConfiguration.class
        }
)
@ContextConfiguration(classes = {ReportesController.class})
public class ReportesControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private Model3DRepositoryPort model3DRepositoryPort;

    private ProyectosStatsDTO proyectosStatsDTO;

    @BeforeEach
    public void setup() {
        proyectosStatsDTO = ProyectosStatsDTO.builder()
                .totalProyectos(42L)
                .regionTop("Bogotá")
                .build();
    }

    // ============ Tests de existencia de endpoints ============

    @Test
    public void testGetProyectosStatsEndpointExists() throws Exception {
        // Arrange
        when(model3DRepositoryPort.countTotalProyectos()).thenReturn(42L);
        when(model3DRepositoryPort.getRegionConMasProyectos()).thenReturn("Bogotá");

        // Act & Assert
        mockMvc.perform(get("/api/v1/reportes/proyectos-stats")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());

        verify(model3DRepositoryPort, times(1)).countTotalProyectos();
        verify(model3DRepositoryPort, times(1)).getRegionConMasProyectos();
    }

    @Test
    public void testEndpointPathIsCorrect() throws Exception {
        // Verifica que la ruta completa /api/v1/reportes/proyectos-stats está mapeada
        when(model3DRepositoryPort.countTotalProyectos()).thenReturn(42L);
        when(model3DRepositoryPort.getRegionConMasProyectos()).thenReturn("Bogotá");

        mockMvc.perform(get("/api/v1/reportes/proyectos-stats"))
                .andExpect(status().isOk());
    }

    @Test
    public void testRutaBaseNoEstaExpuesta() throws Exception {
        // /api/v1/reportes sin el sub-path no debe estar mapeado
        mockMvc.perform(get("/api/v1/reportes"))
                .andExpect(status().isNotFound());
    }

    // ============ Tests de códigos de respuesta HTTP ============

    @Test
    public void testGetProyectosStatsReturnsStatus200() throws Exception {
        // Arrange
        when(model3DRepositoryPort.countTotalProyectos()).thenReturn(42L);
        when(model3DRepositoryPort.getRegionConMasProyectos()).thenReturn("Bogotá");

        // Act & Assert
        mockMvc.perform(get("/api/v1/reportes/proyectos-stats")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());
    }

    @Test
    public void testGetProyectosStatsReturns405WhenMethodIsPost() throws Exception {
        // POST no está mapeado en este controlador
        mockMvc.perform(post("/api/v1/reportes/proyectos-stats")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isMethodNotAllowed());
    }

    @Test
    public void testGetProyectosStatsReturns405WhenMethodIsPut() throws Exception {
        // PUT no está mapeado en este controlador
        mockMvc.perform(put("/api/v1/reportes/proyectos-stats")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isMethodNotAllowed());
    }

    @Test
    public void testGetProyectosStatsReturns405WhenMethodIsDelete() throws Exception {
        // DELETE no está mapeado en este controlador
        mockMvc.perform(delete("/api/v1/reportes/proyectos-stats"))
                .andExpect(status().isMethodNotAllowed());
    }

    // ============ Tests de contenido de respuesta ============

    @Test
    public void testGetProyectosStatsResponseContainsAllFields() throws Exception {
        // Arrange
        when(model3DRepositoryPort.countTotalProyectos()).thenReturn(42L);
        when(model3DRepositoryPort.getRegionConMasProyectos()).thenReturn("Bogotá");

        // Act & Assert — ambos campos del DTO deben estar presentes
        mockMvc.perform(get("/api/v1/reportes/proyectos-stats")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalProyectos", notNullValue()))
                .andExpect(jsonPath("$.regionTop", notNullValue()));
    }

    @Test
    public void testGetProyectosStatsResponseValuesMatchPortData() throws Exception {
        // Arrange
        when(model3DRepositoryPort.countTotalProyectos()).thenReturn(42L);
        when(model3DRepositoryPort.getRegionConMasProyectos()).thenReturn("Bogotá");

        // Act & Assert — los valores deben reflejar exactamente lo que devuelve el puerto
        mockMvc.perform(get("/api/v1/reportes/proyectos-stats")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalProyectos", is(42)))
                .andExpect(jsonPath("$.regionTop", is("Bogotá")));
    }

    @Test
    public void testGetProyectosStatsConCeroProyectos() throws Exception {
        // Caso borde: sin proyectos registrados
        when(model3DRepositoryPort.countTotalProyectos()).thenReturn(0L);
        when(model3DRepositoryPort.getRegionConMasProyectos()).thenReturn(null);

        mockMvc.perform(get("/api/v1/reportes/proyectos-stats")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalProyectos", is(0)))
                .andExpect(jsonPath("$.regionTop").doesNotExist());
    }

    @Test
    public void testGetProyectosStatsDelegatesToPort() throws Exception {
        // Verifica que el controlador construye el DTO desde el puerto sin lógica propia
        when(model3DRepositoryPort.countTotalProyectos()).thenReturn(10L);
        when(model3DRepositoryPort.getRegionConMasProyectos()).thenReturn("Medellín");

        mockMvc.perform(get("/api/v1/reportes/proyectos-stats")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());

        // Ambos métodos del puerto deben ser invocados exactamente una vez
        verify(model3DRepositoryPort, times(1)).countTotalProyectos();
        verify(model3DRepositoryPort, times(1)).getRegionConMasProyectos();
        verifyNoMoreInteractions(model3DRepositoryPort);
    }
}