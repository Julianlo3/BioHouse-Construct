package co.biohouse.monolit.infraestructure.rest.mapper;

import co.biohouse.monolit.domain.model.*;
import co.biohouse.monolit.infraestructure.rest.dto.*;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class MapperDTO {

    public MapperDTO() {
    }

    // --- USER MAPPING ---

    public User userRequestToUser(UserRequest request) {
        if (request == null) return null;
        return new User(
                request.getId(),
                request.getUsername(),
                request.getEmail()
        );
    }

    public UserRequest userToUserRequest(User request) {
        if (request == null) return null;
        return new UserRequest(
                request.getId(),
                request.getUsername(),
                request.getEmail()
        );
    }

    // --- MATERIALS MAPPING ---

    public List<Material> materialsResponseListToMaterialList(List<MaterialsResponse> responses) {
        if (responses == null) return new ArrayList<>();
        return responses.stream().map(dto -> {
            Material material = new Material(
                dto.getTypeMaterial(),
                dto.getPositionX(), dto.getPositionY(), dto.getPositionZ(),
                dto.getRotationX(), dto.getRotationY(), dto.getRotationZ(),
                dto.getOpacity(),
                dto.getAssetPath()
            );
            material.setFloorLevel(dto.getFloorLevel());
            material.setBlockSize(dto.getBlockSize());
            material.setScaleX(dto.getScaleX());
            material.setScaleY(dto.getScaleY());
            material.setScaleZ(dto.getScaleZ());
            material.setIsStarterBlock(dto.getIsStarterBlock());
            return material;
        }).collect(Collectors.toList());
    }

    public List<MaterialsResponse> materialListToMaterialsResponseList(List<Material> materials) {
        if (materials == null) return new ArrayList<>();
        return materials.stream().map(m -> {
            MaterialsResponse dto = new MaterialsResponse();
            dto.setTypeMaterial(m.getTypeMaterial());
            dto.setPositionX(m.getPositionX());
            dto.setPositionY(m.getPositionY());
            dto.setPositionZ(m.getPositionZ());
            dto.setRotationX(m.getRotationX());
            dto.setRotationY(m.getRotationY());
            dto.setRotationZ(m.getRotationZ());
            dto.setOpacity(m.getOpacity());
            dto.setAssetPath(m.getAssetPath());
            dto.setFloorLevel(m.getFloorLevel());
            dto.setBlockSize(m.getBlockSize());
            dto.setScaleX(m.getScaleX());
            dto.setScaleY(m.getScaleY());
            dto.setScaleZ(m.getScaleZ());
            dto.setIsStarterBlock(m.getIsStarterBlock());
            return dto;
        }).collect(Collectors.toList());
    }

    // --- MODEL3D MAPPING ---

    public Model3D model3DRequestToModel3D(Model3DRequest request) {
        if (request == null) return null;
        Model3D model = new Model3D();
        model.setId(request.getId());
        model.setTitle(request.getTitle());
        model.setCity(request.getCity());
        model.setDepartment(request.getDepartment());
        model.setDescription(request.getDescription());
        // El request no suele traer materiales en tu DTO Model3DRequest, se inicializa vacío
        model.setMaterials(new ArrayList<>());
        return model;
    }

    // --- WALL SEGMENT MAPPING ---

    public List<WallSegment> wallSegmentDTOListToDomainList(List<WallSegmentDTO> dtos) {
        if (dtos == null) return new ArrayList<>();
        return dtos.stream().map(d -> {
            WallSegment ws = new WallSegment();
            ws.setStartX(d.getStartX());
            ws.setStartZ(d.getStartZ());
            ws.setDirection(d.getDirection());
            ws.setBlockCount(d.getBlockCount());
            ws.setBlockSize(d.getBlockSize());
            ws.setFloorLevel(d.getFloorLevel());
            return ws;
        }).collect(Collectors.toList());
    }

    public List<WallSegmentDTO> wallSegmentDomainListToDTOList(List<WallSegment> domains) {
        if (domains == null) return new ArrayList<>();
        return domains.stream().map(w -> {
            WallSegmentDTO dto = new WallSegmentDTO();
            dto.setStartX(w.getStartX());
            dto.setStartZ(w.getStartZ());
            dto.setDirection(w.getDirection());
            dto.setBlockCount(w.getBlockCount());
            dto.setBlockSize(w.getBlockSize());
            dto.setFloorLevel(w.getFloorLevel());
            return dto;
        }).collect(Collectors.toList());
    }

    // --- BLOCK MODIFICATION MAPPING ---

    public List<BlockModification> blockModificationDTOListToDomainList(List<BlockModificationDTO> dtos) {
        if (dtos == null) return new ArrayList<>();
        return dtos.stream().map(d -> {
            BlockModification bm = new BlockModification();
            bm.setType(d.getType());
            bm.setPositionX(d.getPositionX());
            bm.setPositionY(d.getPositionY());
            bm.setPositionZ(d.getPositionZ());
            bm.setBlockSize(d.getBlockSize());
            bm.setRotationY(d.getRotationY());
            bm.setFloorLevel(d.getFloorLevel());
            return bm;
        }).collect(Collectors.toList());
    }

    public List<BlockModificationDTO> blockModificationDomainListToDTOList(List<BlockModification> domains) {
        if (domains == null) return new ArrayList<>();
        return domains.stream().map(b -> {
            BlockModificationDTO dto = new BlockModificationDTO();
            dto.setType(b.getType());
            dto.setPositionX(b.getPositionX());
            dto.setPositionY(b.getPositionY());
            dto.setPositionZ(b.getPositionZ());
            dto.setBlockSize(b.getBlockSize());
            dto.setRotationY(b.getRotationY());
            dto.setFloorLevel(b.getFloorLevel());
            return dto;
        }).collect(Collectors.toList());
    }

    // --- FLOOR METADATA MAPPING ---

    public List<FloorMetadata> floorMetadataDTOListToDomainList(List<FloorMetadataDTO> dtos) {
        if (dtos == null) return new ArrayList<>();
        return dtos.stream().map(d -> {
            FloorMetadata fm = new FloorMetadata();
            fm.setLevel(d.getLevel());
            fm.setWallsBuilt(d.isWallsBuilt());
            fm.setHasFloorSlab(d.isHasFloorSlab());
            fm.setHasCeilingSlab(d.isHasCeilingSlab());
            fm.setRoofType(d.getRoofType());
            fm.setOpacity(d.getOpacity());
            fm.setArea(d.getArea());
            return fm;
        }).collect(Collectors.toList());
    }

    public List<FloorMetadataDTO> floorMetadataDomainListToDTOList(List<FloorMetadata> domains) {
        if (domains == null) return new ArrayList<>();
        return domains.stream().map(f -> {
            FloorMetadataDTO dto = new FloorMetadataDTO();
            dto.setLevel(f.getLevel());
            dto.setWallsBuilt(f.isWallsBuilt());
            dto.setHasFloorSlab(f.isHasFloorSlab());
            dto.setHasCeilingSlab(f.isHasCeilingSlab());
            dto.setRoofType(f.getRoofType());
            dto.setOpacity(f.getOpacity());
            dto.setArea(f.getArea());
            return dto;
        }).collect(Collectors.toList());
    }

    // --- MODEL3D MAPPING ---

    public Model3D model3DResponseToModel3D(Model3DResponse response) {
        if (response == null) return null;
        Model3D model = new Model3D();
        model.setId(response.getId());
        model.setTitle(response.getTitle());
        model.setDescription(response.getDescription());
        model.setCity(response.getCity());
        model.setDepartment(response.getDepartment());
        model.setState(response.getState() != null ? response.getState() : "Inicio");
        model.setOwner(userRequestToUser(response.getOwner()));
        model.setMaterials(materialsResponseListToMaterialList(response.getMaterials()));
        model.setWallSegments(wallSegmentDTOListToDomainList(response.getWallSegments()));
        model.setModifications(blockModificationDTOListToDomainList(response.getModifications()));
        model.setFloors(floorMetadataDTOListToDomainList(response.getFloors()));
        return model;
    }

    public Model3DResponse model3DToModel3DResponse(Model3D model) {
        if (model == null) return null;
        Model3DResponse response = new Model3DResponse();
        response.setId(model.getId());
        response.setTitle(model.getTitle());
        response.setDescription(model.getDescription());
        response.setCity(model.getCity());
        response.setDepartment(model.getDepartment());
        response.setState(model.getState() != null ? model.getState() : "Inicio");
        response.setMaterials(materialListToMaterialsResponseList(model.getMaterials()));
        response.setWallSegments(wallSegmentDomainListToDTOList(model.getWallSegments()));
        response.setModifications(blockModificationDomainListToDTOList(model.getModifications()));
        response.setFloors(floorMetadataDomainListToDTOList(model.getFloors()));
        response.setOwner(userToUserRequest(model.getOwner()));
        return response;
    }

    // --- MODEL3D UNIQUE MAPPING (LISTS) ---

    public List<Model3DResponseUnique> modelListToModelResponseUniqueList(List<Model3D> models) {
        if (models == null) return new ArrayList<>();
        return models.stream().map(m -> {
            Model3DResponseUnique dto = new Model3DResponseUnique();
            dto.setId(m.getId());
            dto.setTitle(m.getTitle());
            dto.setDescription(m.getDescription());
            dto.setCity(m.getCity());
            dto.setDepartment(m.getDepartment());
            if (m.getOwner() != null) {
                dto.setOwnerId(m.getOwner().getId());
            }
            dto.setState(m.getState());
            return dto;
        }).collect(Collectors.toList());
    }

    public List<Model3D> modelResponseUniqueListToModelList(List<Model3DResponseUnique> dtos) {
        if (dtos == null) return new ArrayList<>();
        return dtos.stream().map(dto -> {
            Model3D model = new Model3D();
            model.setId(dto.getId());
            model.setTitle(dto.getTitle());
            model.setDescription(dto.getDescription());
            model.setCity(dto.getCity());
            model.setDepartment(dto.getDepartment());
            model.setMaterials(new ArrayList<>()); // Los Unique no tienen materiales
            return model;
        }).collect(Collectors.toList());
    }

    // --- MODEL STATE DTO MAPPING ---

    public ModelStateDTO model3DToModelStateDTO(Model3D model) {
        if (model == null) return null;
        ModelStateDTO dto = new ModelStateDTO();
        dto.setId(model.getId());
        dto.setTitleOfModel(model.getTitle());
        dto.setState(model.getState() != null ? model.getState() : "Inicio");
        return dto;
    }

    public Model3D modelStateDTOToModel3D(ModelStateDTO dto) {
        if (dto == null) return null;
        Model3D model = new Model3D();
        model.setId(dto.getId());
        model.setTitle(dto.getTitleOfModel());
        model.setState(dto.getState() != null ? dto.getState() : "Inicio");
        return model;
    }

    public List<ModelStateDTO> modelListToModelStateDTOList(List<Model3D> models) {
        if (models == null) return new ArrayList<>();
        return models.stream()
                .map(this::model3DToModelStateDTO)
                .collect(Collectors.toList());
    }
}