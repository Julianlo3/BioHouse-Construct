package co.biohouse.monolit;

import co.biohouse.monolit.aplication.ports.Out.Model3DRepositoryPort;
import co.biohouse.monolit.domain.model.Model3D;
import co.biohouse.monolit.domain.model.User;
import co.biohouse.monolit.domain.service.Model3DService;
import co.biohouse.monolit.infraestructure.persistence.entity.Model3DEntity;
import co.biohouse.monolit.infraestructure.persistence.mapper.MapperEntity;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;
import static org.junit.jupiter.api.Assertions.*;

@ExtendWith(MockitoExtension.class)
public class Model3DServiceTest {

    @Mock
    private Model3DRepositoryPort model3DRepository;

    @Mock
    private MapperEntity model3DMapper;

    @InjectMocks
    private Model3DService model3DService;

    private Model3D testModel3D;
    private Model3DEntity testModel3DEntity;
    private User testUser;

    // Configuración común para las pruebas
    @BeforeEach
    public void setup() {
        // Crear datos de prueba para User
        testUser = new User(1L, "testUser", "test@example.com");

        // Crear datos de prueba para Model3D
        testModel3D = new Model3D(
                1L,
                "Casa Moderna",
                "Una casa moderna de 2 pisos",
                new ArrayList<>()
        );
        testModel3D.setCity("Bogotá");
        testModel3D.setDepartment("Cundinamarca");
        testModel3D.setState("Inicio");
        testModel3D.setOwner(testUser);

        // Crear datos de prueba para Model3DEntity
        testModel3DEntity = new Model3DEntity();
        testModel3DEntity.setId(1L);
        testModel3DEntity.setTitle("Casa Moderna");
        testModel3DEntity.setDescription("Una casa moderna de 2 pisos");
        testModel3DEntity.setCity("Bogotá");
        testModel3DEntity.setDepartment("Cundinamarca");
        testModel3DEntity.setState("Inicio");
    }

    // Prueba para crear un modelo 3D exitosamente
    @Test
    public void testCreateModel_Success() {
        // Arrange
        when(model3DMapper.model3DToModel3DEntity(testModel3D, testUser)).thenReturn(testModel3DEntity);
        when(model3DRepository.saveModel(any(Model3DEntity.class))).thenReturn(testModel3DEntity);
        when(model3DMapper.model3DEntityToModel3D(testModel3DEntity)).thenReturn(testModel3D);

        // Act
        Model3D result = model3DService.createModel(testModel3D);

        // Assert
        assertNotNull(result);
        assertEquals(testModel3D.getTitle(), result.getTitle());
        assertEquals(testModel3D.getDescription(), result.getDescription());
        assertEquals(testModel3D.getCity(), result.getCity());
        verify(model3DMapper, times(1)).model3DToModel3DEntity(testModel3D, testUser);
        verify(model3DRepository, times(1)).saveModel(any(Model3DEntity.class));
        verify(model3DMapper, times(1)).model3DEntityToModel3D(testModel3DEntity);
    }

    // Prueba para crear un modelo 3D cuando ocurre un error en el mapeo de la entidad
    @Test
    public void testCreateModel_Error() {
        // Arrange
        when(model3DMapper.model3DToModel3DEntity(testModel3D, testUser)).thenThrow(new RuntimeException("Error al mapear entidad"));

        // Act & Assert
        assertThrows(RuntimeException.class, () -> {
            model3DService.createModel(testModel3D);
        });
        verify(model3DMapper, times(1)).model3DToModel3DEntity(testModel3D, testUser);
        verify(model3DRepository, never()).saveModel(any());
    }

    // Prueba para actualizar un modelo 3D exitosamente
    @Test
    public void testUpdateModel_Success() {
        // Arrange
        when(model3DMapper.model3DToModel3DEntity(testModel3D, testUser)).thenReturn(testModel3DEntity);
        when(model3DRepository.updateModel(eq(testModel3D.getId()), any(Model3DEntity.class))).thenReturn(testModel3DEntity);

        // Act
        Model3D result = model3DService.updateModel(testModel3D);

        // Assert
        assertNotNull(result);
        assertEquals(testModel3D.getId(), result.getId());
        assertEquals(testModel3D.getTitle(), result.getTitle());
        verify(model3DMapper, times(1)).model3DToModel3DEntity(testModel3D, testUser);
        verify(model3DRepository, times(1)).updateModel(eq(testModel3D.getId()), any(Model3DEntity.class));
    }

    // Prueba para actualizar un modelo 3D cuando ocurre un error en el mapeo de la entidad
    @Test
    public void testGetListModels_Success() {
        // Arrange
        Model3DEntity entity2 = new Model3DEntity();
        entity2.setId(2L);
        entity2.setTitle("Casa Tradicional");
        entity2.setDescription("Una casa tradicional");

        List<Model3DEntity> entities = Arrays.asList(testModel3DEntity, entity2);
        Model3D model2 = new Model3D(2L, "Casa Tradicional", "Una casa tradicional", new ArrayList<>());

        when(model3DRepository.listModelByUser(testUser.getId())).thenReturn(entities);
        when(model3DMapper.model3DEntityToModel3D(testModel3DEntity)).thenReturn(testModel3D);
        when(model3DMapper.model3DEntityToModel3D(entity2)).thenReturn(model2);

        // Act
        List<Model3D> results = model3DService.getListModels(testUser);

        // Assert
        assertNotNull(results);
        assertEquals(2, results.size());
        assertEquals(testModel3D.getTitle(), results.get(0).getTitle());
        assertEquals(model2.getTitle(), results.get(1).getTitle());
        verify(model3DRepository, times(1)).listModelByUser(testUser.getId());
        verify(model3DMapper, times(2)).model3DEntityToModel3D(any(Model3DEntity.class));
    }

    // Prueba para obtener la lista de modelos 3D de un usuario cuando no tiene ningún modelo registrado
    @Test
    public void testGetListModels_EmptyList() {
        // Arrange
        when(model3DRepository.listModelByUser(testUser.getId())).thenReturn(new ArrayList<>());

        // Act
        List<Model3D> results = model3DService.getListModels(testUser);

        // Assert
        assertNotNull(results);
        assertEquals(0, results.size());
        verify(model3DRepository, times(1)).listModelByUser(testUser.getId());
    }

    // Prueba para actualizar un modelo 3D cuando ocurre un error en el mapeo de la entidad
    @Test
    public void testGetAllModels_Success() {
        // Arrange
        Model3DEntity entity2 = new Model3DEntity();
        entity2.setId(2L);
        entity2.setTitle("Casa Pequeña");
        entity2.setDescription("Una casa pequeña");

        List<Model3DEntity> entities = Arrays.asList(testModel3DEntity, entity2);
        Model3D model2 = new Model3D(2L, "Casa Pequeña", "Una casa pequeña", new ArrayList<>());

        when(model3DRepository.listAllModels()).thenReturn(entities);
        when(model3DMapper.model3DEntityToModel3D(testModel3DEntity)).thenReturn(testModel3D);
        when(model3DMapper.model3DEntityToModel3D(entity2)).thenReturn(model2);

        // Act
        List<Model3D> results = model3DService.getAllModels();

        // Assert
        assertNotNull(results);
        assertEquals(2, results.size());
        assertEquals(testModel3D.getTitle(), results.get(0).getTitle());
        assertEquals(model2.getTitle(), results.get(1).getTitle());
        verify(model3DRepository, times(1)).listAllModels();
        verify(model3DMapper, times(2)).model3DEntityToModel3D(any(Model3DEntity.class));
    }

    // Prueba para obtener la lista de todos los modelos 3D cuando no hay ningún modelo registrado
    @Test
    public void testGetAllModels_EmptyList() {
        // Arrange
        when(model3DRepository.listAllModels()).thenReturn(new ArrayList<>());

        // Act
        List<Model3D> results = model3DService.getAllModels();

        // Assert
        assertNotNull(results);
        assertEquals(0, results.size());
        verify(model3DRepository, times(1)).listAllModels();
    }

    // Prueba para actualizar un modelo 3D cuando ocurre un error en el mapeo de la entidad
    @Test
    public void testDeleteModel_Success() {
        // Arrange
        when(model3DRepository.deleteModelById(testModel3D.getId())).thenReturn(true);

        // Act
        boolean result = model3DService.deleteModel(testModel3D);

        // Assert
        assertTrue(result);
        verify(model3DRepository, times(1)).deleteModelById(testModel3D.getId());
    }

    // Prueba para actualizar un modelo 3D cuando ocurre un error en el mapeo de la entidad
    @Test
    public void testDeleteModel_Failure() {
        // Arrange
        when(model3DRepository.deleteModelById(testModel3D.getId())).thenReturn(false);

        // Act
        boolean result = model3DService.deleteModel(testModel3D);

        // Assert
        assertFalse(result);
        verify(model3DRepository, times(1)).deleteModelById(testModel3D.getId());
    }

    // Prueba para obtener un modelo 3D por ID exitosamente
    @Test
    public void testGetModelById_Success() {
        // Arrange
        Long modelId = 1L;
        when(model3DRepository.getModelById(modelId)).thenReturn(testModel3DEntity);
        when(model3DMapper.model3DEntityToModel3D(testModel3DEntity)).thenReturn(testModel3D);

        // Act
        Model3D result = model3DService.getModelById(modelId);

        // Assert
        assertNotNull(result);
        assertEquals(testModel3D.getId(), result.getId());
        assertEquals(testModel3D.getTitle(), result.getTitle());
        verify(model3DRepository, times(1)).getModelById(modelId);
        verify(model3DMapper, times(1)).model3DEntityToModel3D(testModel3DEntity);
    }

    // Prueba para obtener un modelo 3D por ID cuando no existe
    @Test
    public void testGetModelById_NotFound() {
        // Arrange
        Long modelId = 999L;
        when(model3DRepository.getModelById(modelId)).thenReturn(null);

        // Act & Assert
        assertThrows(RuntimeException.class, () -> {
            model3DService.getModelById(modelId);
        });
        verify(model3DRepository, times(1)).getModelById(modelId);
    }

    // Prueba para actualizar el estado de un modelo 3D exitosamente
    @Test
    public void testUpdateModelState_Success() {
        // Arrange
        Long modelId = 1L;
        String newState = "En Construcción";
        when(model3DRepository.updateModelState(modelId, newState)).thenReturn(true);

        // Act
        boolean result = model3DService.updateModelState(modelId, newState);

        // Assert
        assertTrue(result);
        verify(model3DRepository, times(1)).updateModelState(modelId, newState);
    }

    // Prueba para actualizar el estado de un modelo 3D cuando ocurre un error en el mapeo de la entidad
    @Test
    public void testUpdateModelState_Failure() {
        // Arrange
        Long modelId = 999L;
        String newState = "Completado";
        when(model3DRepository.updateModelState(modelId, newState)).thenReturn(false);

        // Act
        boolean result = model3DService.updateModelState(modelId, newState);

        // Assert
        assertFalse(result);
        verify(model3DRepository, times(1)).updateModelState(modelId, newState);
    }

    // Prueba para actualizar el estado de un modelo 3D con un estado no válido
    @Test
    public void testUpdateModelState_InvalidState() {
        // Arrange
        Long modelId = 1L;
        String invalidState = "";
        when(model3DRepository.updateModelState(modelId, invalidState)).thenReturn(false);

        // Act
        boolean result = model3DService.updateModelState(modelId, invalidState);

        // Assert
        assertFalse(result);
        verify(model3DRepository, times(1)).updateModelState(modelId, invalidState);
    }
}
