package co.biohouse.monolit.Web;

import com.fasterxml.jackson.databind.ObjectMapper;
import co.biohouse.monolit.domain.model.Model3D;
import co.biohouse.monolit.domain.model.User;
import co.biohouse.monolit.domain.service.Model3DService;
import co.biohouse.monolit.infraestructure.rest.controller.Model3DController;
import co.biohouse.monolit.infraestructure.rest.dto.*;
import co.biohouse.monolit.infraestructure.rest.mapper.MapperDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.SecurityFilterAutoConfiguration;
import org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration;
import org.springframework.boot.autoconfigure.jdbc.DataSourceTransactionManagerAutoConfiguration;
import org.springframework.boot.autoconfigure.orm.jpa.HibernateJpaAutoConfiguration;

import java.util.ArrayList;
import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(
    controllers = Model3DController.class,
    excludeAutoConfiguration = {
        SecurityAutoConfiguration.class,
        SecurityFilterAutoConfiguration.class,
        DataSourceAutoConfiguration.class,
        DataSourceTransactionManagerAutoConfiguration.class,
        HibernateJpaAutoConfiguration.class
    }
)
@ContextConfiguration(classes = {Model3DController.class})
public class Model3DControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private Model3DService modelService;

    private Model3D testModel3D;
    private Model3DResponse testModel3DResponse;
    private User testUser;
    private UserRequest testUserRequest;
    private Model3DRequest testModel3DRequest;
    private ModelStateDTO testModelStateDTO;

    @BeforeEach
    public void setup() {
        // Crear usuario de prueba
        testUser = new User(1L, "testUser", "test@example.com");

        // Crear modelo 3D de prueba
        testModel3D = new Model3D(1L, "Casa Moderna", "Una casa moderna de 2 pisos", new ArrayList<>());
        testModel3D.setCity("Bogotá");
        testModel3D.setDepartment("Cundinamarca");
        testModel3D.setState("Inicio");
        testModel3D.setOwner(testUser);

        // Crear DTO de respuesta
        testModel3DResponse = new Model3DResponse();
        testModel3DResponse.setId(1L);
        testModel3DResponse.setTitle("Casa Moderna");
        testModel3DResponse.setDescription("Una casa moderna de 2 pisos");
        testModel3DResponse.setCity("Bogotá");
        testModel3DResponse.setDepartment("Cundinamarca");
        testModel3DResponse.setState("Inicio");

        // Crear request de usuario
        testUserRequest = new UserRequest();
        testUserRequest.setId(1L);
        testUserRequest.setUsername("testUser");
        testUserRequest.setEmail("test@example.com");

        // Crear request de modelo
        testModel3DRequest = new Model3DRequest();
        testModel3DRequest.setId(1L);

        // Crear DTO de estado
        testModelStateDTO = new ModelStateDTO();
        testModelStateDTO.setId(1L);
        testModelStateDTO.setState("En Construcción");
    }

    // ============ Tests para validar que los endpoints existen ============

    @Test
    public void testSaveModelEndpointExists() throws Exception {
        // Arrange
        when(modelService.createModel(any(Model3D.class))).thenReturn(testModel3D);

        // Act & Assert
        mockMvc.perform(post("/api/v1/models/save")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModel3DResponse)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", is(1)))
                .andExpect(jsonPath("$.title", is("Casa Moderna")));

        verify(modelService, times(1)).createModel(any(Model3D.class));
    }

    @Test
    public void testUpdateModelEndpointExists() throws Exception {
        // Arrange
        when(modelService.updateModel(any(Model3D.class))).thenReturn(testModel3D);

        // Act & Assert
        mockMvc.perform(put("/api/v1/models/update")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModel3DResponse)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title", is("Casa Moderna")));

        verify(modelService, times(1)).updateModel(any(Model3D.class));
    }

    @Test
    public void testListModelsByUserEndpointExists() throws Exception {
        // Arrange
        List<Model3D> models = new ArrayList<>();
        models.add(testModel3D);

        when(modelService.getListModels(any(User.class))).thenReturn(models);

        // Act & Assert
        mockMvc.perform(post("/api/v1/models/user/list")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testUserRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        verify(modelService, times(1)).getListModels(any(User.class));
    }

    @Test
    public void testDeleteModelEndpointExists() throws Exception {
        // Arrange
        when(modelService.deleteModel(any(Model3D.class))).thenReturn(true);

        // Act & Assert
        mockMvc.perform(delete("/api/v1/models/delete")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModel3DRequest)))
                .andExpect(status().isNoContent());

        verify(modelService, times(1)).deleteModel(any(Model3D.class));
    }

    @Test
    public void testSearchModelEndpointExists() throws Exception {
        // Arrange
        when(modelService.getModelById(1L)).thenReturn(testModel3D);

        // Act & Assert
        mockMvc.perform(post("/api/v1/models/search")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModel3DRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title", is("Casa Moderna")));

        verify(modelService, times(1)).getModelById(1L);
    }

    @Test
    public void testListAllModelsEndpointExists() throws Exception {
        // Arrange
        List<Model3D> models = new ArrayList<>();
        models.add(testModel3D);

        when(modelService.getAllModels()).thenReturn(models);

        // Act & Assert
        mockMvc.perform(get("/api/v1/models/all")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));

        verify(modelService, times(1)).getAllModels();
    }

    @Test
    public void testUpdateModelStateEndpointExists() throws Exception {
        // Arrange
        when(modelService.updateModelState(1L, "En Construcción")).thenReturn(true);

        // Act & Assert
        mockMvc.perform(put("/api/v1/models/update-state")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModelStateDTO)))
                .andExpect(status().isNoContent());

        verify(modelService, times(1)).updateModelState(1L, "En Construcción");
    }

    // ============ Tests para validar códigos de respuesta HTTP ============

    @Test
    public void testSaveModelReturnsStatus201Created() throws Exception {
        // Arrange
        when(modelService.createModel(any(Model3D.class))).thenReturn(testModel3D);

        // Act & Assert
        mockMvc.perform(post("/api/v1/models/save")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModel3DResponse)))
                .andExpect(status().isCreated());
    }

    @Test
    public void testUpdateModelReturnsStatus200Ok() throws Exception {
        // Arrange
        when(modelService.updateModel(any(Model3D.class))).thenReturn(testModel3D);

        // Act & Assert
        mockMvc.perform(put("/api/v1/models/update")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModel3DResponse)))
                .andExpect(status().isOk());
    }

    @Test
    public void testListModelsByUserReturnsStatus200Ok() throws Exception {
        // Arrange
        when(modelService.getListModels(any(User.class))).thenReturn(new ArrayList<>());

        // Act & Assert
        mockMvc.perform(post("/api/v1/models/user/list")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testUserRequest)))
                .andExpect(status().isOk());
    }

    @Test
    public void testDeleteModelReturnsStatus204NoContent() throws Exception {
        // Arrange
        when(modelService.deleteModel(any(Model3D.class))).thenReturn(true);

        // Act & Assert
        mockMvc.perform(delete("/api/v1/models/delete")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModel3DRequest)))
                .andExpect(status().isNoContent());
    }

    @Test
    public void testDeleteModelReturnsStatus404NotFound() throws Exception {
        // Arrange
        when(modelService.deleteModel(any(Model3D.class))).thenReturn(false);

        // Act & Assert
        mockMvc.perform(delete("/api/v1/models/delete")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModel3DRequest)))
                .andExpect(status().isNotFound());
    }

    @Test
    public void testSearchModelReturnsStatus200Ok() throws Exception {
        // Arrange
        when(modelService.getModelById(1L)).thenReturn(testModel3D);

        // Act & Assert
        mockMvc.perform(post("/api/v1/models/search")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModel3DRequest)))
                .andExpect(status().isOk());
    }

    @Test
    public void testListAllModelsReturnsStatus200Ok() throws Exception {
        // Arrange
        when(modelService.getAllModels()).thenReturn(new ArrayList<>());

        // Act & Assert
        mockMvc.perform(get("/api/v1/models/all")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());
    }

    @Test
    public void testUpdateModelStateReturnsStatus204NoContent() throws Exception {
        // Arrange
        when(modelService.updateModelState(1L, "En Construcción")).thenReturn(true);

        // Act & Assert
        mockMvc.perform(put("/api/v1/models/update-state")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModelStateDTO)))
                .andExpect(status().isNoContent());
    }

    @Test
    public void testUpdateModelStateReturnsStatus404NotFound() throws Exception {
        // Arrange
        when(modelService.updateModelState(1L, "En Construcción")).thenReturn(false);

        // Act & Assert
        mockMvc.perform(put("/api/v1/models/update-state")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModelStateDTO)))
                .andExpect(status().isNotFound());
    }

    // ============ Tests para validar contenido de respuesta ============

    @Test
    public void testSaveModelResponseContainsCorrectData() throws Exception {
        // Arrange
        when(modelService.createModel(any(Model3D.class))).thenReturn(testModel3D);

        // Act & Assert
        mockMvc.perform(post("/api/v1/models/save")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModel3DResponse)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andExpect(jsonPath("$.title", notNullValue()))
                .andExpect(jsonPath("$.description", notNullValue()))
                .andExpect(jsonPath("$.city", notNullValue()))
                .andExpect(jsonPath("$.state", notNullValue()));
    }


    @Test
    public void testSearchModelResponseHasCorrectStructure() throws Exception {
        // Arrange
        when(modelService.getModelById(1L)).thenReturn(testModel3D);

        // Act & Assert
        mockMvc.perform(post("/api/v1/models/search")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModel3DRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(1)))
                .andExpect(jsonPath("$.title", is("Casa Moderna")))
                .andExpect(jsonPath("$.city", is("Bogotá")));
    }

    @Test
    public void testAllEndpointsAreAccessible() throws Exception {
        // Este test valida que todos los endpoints están mapeados correctamente
        
        // POST /api/v1/models/save
        when(modelService.createModel(any(Model3D.class))).thenReturn(testModel3D);
        mockMvc.perform(post("/api/v1/models/save")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModel3DResponse)))
                .andExpect(status().isCreated());

        // PUT /api/v1/models/update
        when(modelService.updateModel(any(Model3D.class))).thenReturn(testModel3D);
        mockMvc.perform(put("/api/v1/models/update")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModel3DResponse)))
                .andExpect(status().isOk());

        // POST /api/v1/models/user/list
        when(modelService.getListModels(any(User.class))).thenReturn(new ArrayList<>());
        mockMvc.perform(post("/api/v1/models/user/list")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testUserRequest)))
                .andExpect(status().isOk());

        // GET /api/v1/models/all
        when(modelService.getAllModels()).thenReturn(new ArrayList<>());
        mockMvc.perform(get("/api/v1/models/all"))
                .andExpect(status().isOk());

        // POST /api/v1/models/search
        when(modelService.getModelById(1L)).thenReturn(testModel3D);
        mockMvc.perform(post("/api/v1/models/search")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModel3DRequest)))
                .andExpect(status().isOk());

        // DELETE /api/v1/models/delete
        when(modelService.deleteModel(any(Model3D.class))).thenReturn(true);
        mockMvc.perform(delete("/api/v1/models/delete")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModel3DRequest)))
                .andExpect(status().isNoContent());

        // PUT /api/v1/models/update-state
        when(modelService.updateModelState(1L, "En Construcción")).thenReturn(true);
        mockMvc.perform(put("/api/v1/models/update-state")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testModelStateDTO)))
                .andExpect(status().isNoContent());
    }
}
