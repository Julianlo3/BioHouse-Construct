package co.biohouse.monolit.infraestructure.persistence.mapper;

import java.util.List;
import java.util.stream.Collectors;
import java.util.ArrayList;

import co.biohouse.monolit.domain.model.*;
import co.biohouse.monolit.infraestructure.persistence.entity.*;
import org.springframework.stereotype.Component;

@Component
public class MapperEntity {

    public MapperEntity() {
    }

    // --- MAPEO DE DOMINIO A ENTIDAD ---

    public UserEntity userToUserEntity(User user) {
        if (user == null) return null;
        UserEntity entity = new UserEntity();
        entity.setId(user.getId());
        entity.setUsername(user.getUsername());
        entity.setEmail(user.getEmail());
        // La lista de modelos se suele manejar por separado para evitar ciclos infinitos
        return entity;
    }

    // --- WALL SEGMENT MAPPING ---

    public List<WallSegmentEntity> wallSegmentListToEntityList(List<WallSegment> segments, Model3DEntity modelEntity) {
        if (segments == null) return new ArrayList<>();
        return segments.stream().map(s -> {
            WallSegmentEntity e = new WallSegmentEntity();
            e.setStartX(s.getStartX());
            e.setStartZ(s.getStartZ());
            e.setDirection(s.getDirection());
            e.setBlockCount(s.getBlockCount());
            e.setBlockSize(s.getBlockSize());
            e.setFloorLevel(s.getFloorLevel());
            e.setModel(modelEntity);
            return e;
        }).collect(Collectors.toList());
    }

    public List<WallSegment> wallSegmentEntityListToDomainList(List<WallSegmentEntity> entities) {
        if (entities == null) return new ArrayList<>();
        return entities.stream().map(e -> {
            WallSegment s = new WallSegment();
            s.setStartX(e.getStartX());
            s.setStartZ(e.getStartZ());
            s.setDirection(e.getDirection());
            s.setBlockCount(e.getBlockCount());
            s.setBlockSize(e.getBlockSize());
            s.setFloorLevel(e.getFloorLevel());
            return s;
        }).collect(Collectors.toList());
    }

    // --- BLOCK MODIFICATION MAPPING ---

    public List<BlockModificationEntity> blockModificationListToEntityList(List<BlockModification> modifications, Model3DEntity modelEntity) {
        if (modifications == null) return new ArrayList<>();
        return modifications.stream().map(b -> {
            BlockModificationEntity e = new BlockModificationEntity();
            e.setType(b.getType());
            e.setPositionX(b.getPositionX());
            e.setPositionY(b.getPositionY());
            e.setPositionZ(b.getPositionZ());
            e.setBlockSize(b.getBlockSize());
            e.setRotationY(b.getRotationY());
            e.setFloorLevel(b.getFloorLevel());
            e.setModel(modelEntity);
            return e;
        }).collect(Collectors.toList());
    }

    public List<BlockModification> blockModificationEntityListToDomainList(List<BlockModificationEntity> entities) {
        if (entities == null) return new ArrayList<>();
        return entities.stream().map(e -> {
            BlockModification b = new BlockModification();
            b.setType(e.getType());
            b.setPositionX(e.getPositionX());
            b.setPositionY(e.getPositionY());
            b.setPositionZ(e.getPositionZ());
            b.setBlockSize(e.getBlockSize());
            b.setRotationY(e.getRotationY());
            b.setFloorLevel(e.getFloorLevel());
            return b;
        }).collect(Collectors.toList());
    }

    // --- FLOOR METADATA MAPPING ---

    public List<FloorMetadataEntity> floorMetadataListToEntityList(List<FloorMetadata> floors, Model3DEntity modelEntity) {
        if (floors == null) return new ArrayList<>();
        return floors.stream().map(f -> {
            FloorMetadataEntity e = new FloorMetadataEntity();
            e.setLevel(f.getLevel());
            e.setWallsBuilt(f.isWallsBuilt());
            e.setHasFloorSlab(f.isHasFloorSlab());
            e.setHasCeilingSlab(f.isHasCeilingSlab());
            e.setRoofType(f.getRoofType());
            e.setOpacity(f.getOpacity());
            e.setArea(f.getArea());
            e.setModel(modelEntity);
            return e;
        }).collect(Collectors.toList());
    }

    public List<FloorMetadata> floorMetadataEntityListToDomainList(List<FloorMetadataEntity> entities) {
        if (entities == null) return new ArrayList<>();
        return entities.stream().map(e -> {
            FloorMetadata f = new FloorMetadata();
            f.setLevel(e.getLevel());
            f.setWallsBuilt(e.isWallsBuilt());
            f.setHasFloorSlab(e.isHasFloorSlab());
            f.setHasCeilingSlab(e.isHasCeilingSlab());
            f.setRoofType(e.getRoofType());
            f.setOpacity(e.getOpacity());
            f.setArea(e.getArea());
            return f;
        }).collect(Collectors.toList());
    }

    // --- MODEL3D MAPPING ---

    public Model3DEntity model3DToModel3DEntity(Model3D model, User owner) {
        if (model == null) return null;
        Model3DEntity entity = new Model3DEntity();
        entity.setId(model.getId());
        entity.setTitle(model.getTitle());
        entity.setDescription(model.getDescription());
        entity.setCity(model.getCity());
        entity.setDepartment(model.getDepartment());
        entity.setState(model.getState() != null ? model.getState() : "Inicio");
        entity.setOwner(userToUserEntity(owner));
        
        entity.setMaterials(materialListToMaterialEntityList(model.getMaterials(), entity));
        entity.setWallSegments(wallSegmentListToEntityList(model.getWallSegments(), entity));
        entity.setModifications(blockModificationListToEntityList(model.getModifications(), entity));
        entity.setFloors(floorMetadataListToEntityList(model.getFloors(), entity));
        
        return entity;
    }

    // Mapear lista de Material a lista de MaterialEntity, asignando la referencia al Model3DEntity
    public List<MaterialEntity> materialListToMaterialEntityList(List<Material> materials, Model3DEntity modelEntity) {
        if (materials == null) return new ArrayList<>();
        return materials.stream().map(m -> {
            MaterialEntity me = new MaterialEntity();
            me.setTypeMaterial(m.getTypeMaterial());
            me.setPosX(m.getPositionX());
            me.setPosY(m.getPositionY());
            me.setPosZ(m.getPositionZ());
            me.setRotX(m.getRotationX());
            me.setRotY(m.getRotationY());
            me.setRotZ(m.getRotationZ());
            me.setOpacity((float) m.getOpacity());
            me.setAssetPath(m.getAssetPath());
            me.setFloorLevel(m.getFloorLevel());
            me.setBlockSize(m.getBlockSize());
            me.setScaleX(m.getScaleX());
            me.setScaleY(m.getScaleY());
            me.setScaleZ(m.getScaleZ());
            me.setIsStarterBlock(m.getIsStarterBlock());
            me.setModel(modelEntity); // Referencia circular necesaria para JPA
            return me;
        }).collect(Collectors.toList());
    }

    // --- MAPEO DE ENTIDAD A DOMINIO ---

    public User userEntityToUser(UserEntity entity) {
        if (entity == null) return null;
        return new User(entity.getId(), entity.getUsername(), entity.getEmail());
    }

    // Mapear Model3DEntity a Model3D, incluyendo sus relaciones
    public Model3D model3DEntityToModel3D(Model3DEntity entity) {
        if (entity == null) return null;
        Model3D domainModel = new Model3D();
        domainModel.setId(entity.getId());
        domainModel.setTitle(entity.getTitle());
        domainModel.setDescription(entity.getDescription());
        domainModel.setCity(entity.getCity());
        domainModel.setDepartment(entity.getDepartment());
        domainModel.setState(entity.getState() != null ? entity.getState() : "Inicio");
        domainModel.setOwner(userEntityToUser(entity.getOwner()));
        
        domainModel.setMaterials(materialEntityListToMaterialList(entity.getMaterials()));
        domainModel.setWallSegments(wallSegmentEntityListToDomainList(entity.getWallSegments()));
        domainModel.setModifications(blockModificationEntityListToDomainList(entity.getModifications()));
        domainModel.setFloors(floorMetadataEntityListToDomainList(entity.getFloors()));
        
        return domainModel;
    }

    // Mapear lista de MaterialEntity a lista de Material
    public List<Material> materialEntityListToMaterialList(List<MaterialEntity> entities) {
        if (entities == null) return new ArrayList<>();
        return entities.stream().map(e -> {
            Material material = new Material(
                e.getTypeMaterial(),
                e.getPosX(), e.getPosY(), e.getPosZ(),
                e.getRotX(), e.getRotY(), e.getRotZ(),
                e.getOpacity(),
                e.getAssetPath()
            );
            material.setFloorLevel(e.getFloorLevel());
            material.setBlockSize(e.getBlockSize());
            material.setScaleX(e.getScaleX());
            material.setScaleY(e.getScaleY());
            material.setScaleZ(e.getScaleZ());
            material.setIsStarterBlock(e.getIsStarterBlock());
            return material;
        }).collect(Collectors.toList());
    }
}