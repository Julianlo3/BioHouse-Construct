package co.biohouse.monolit.infraestructure.rest.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@AllArgsConstructor
public class Model3DResponse {
    private Long id;
    private String title;
    private String description;
    private String city;
    private String department;
    private String state;
    private List<MaterialsResponse> materials;
    private List<WallSegmentDTO> wallSegments;
    private List<BlockModificationDTO> modifications;
    private List<FloorMetadataDTO> floors;
    private UserRequest owner;

    public Model3DResponse() {
        this.id = null;
        this.title = "";
        this.description = "";
        this.city = "";
        this.department = "";
        this.state = "Inicio";
        this.materials = new ArrayList<>();
        this.wallSegments = new ArrayList<>();
        this.modifications = new ArrayList<>();
        this.floors = new ArrayList<>();
        this.owner = new UserRequest();
    }
}
