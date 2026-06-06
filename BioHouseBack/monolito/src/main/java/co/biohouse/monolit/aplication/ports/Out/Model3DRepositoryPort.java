package co.biohouse.monolit.aplication.ports.Out;

import co.biohouse.monolit.infraestructure.persistence.entity.Model3DEntity;
import co.biohouse.monolit.infraestructure.persistence.entity.MaterialEntity;

import java.util.List;

public interface Model3DRepositoryPort {
    Model3DEntity saveModel(Model3DEntity model);
    Model3DEntity getModelById(Long id);
    List<Model3DEntity> listModelByUser(Long userId);
    List<Model3DEntity> listAllModels();
    boolean deleteModelById(Long id);
    Model3DEntity updateModel(Long id, Model3DEntity model);
    boolean updateModelState(Long id, String state);
    
    // Materiales
    List<MaterialEntity> getMaterialsModel(Long modelId);
    boolean saveListMaterials(List<MaterialEntity> materials);
    boolean deleteMaterialsByModelId(Long modelId);

    // WallSegments
    boolean deleteWallSegmentsByModelId(Long modelId);

    // Modifications
    boolean deleteModificationsByModelId(Long modelId);

    // Floors
    boolean deleteFloorsByModelId(Long modelId);

    // Reportes
    long countTotalProyectos();
    String getRegionConMasProyectos();
    Double getPromedioArea();
    Double getPromedioPrecio();
}
