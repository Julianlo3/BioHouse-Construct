package co.biohouse.monolit.domain.model;

import java.util.ArrayList;
import java.util.List;

// Modelo 3D que contendrá información sobre su estructura , estado y materiales.

public class Model3D {
    private Long id;
    private String title;
    private String description;
    private String city;
    private String department;
    private String state = "Inicio";
    private List<Material> materials = new ArrayList<>();
    private List<WallSegment> wallSegments = new ArrayList<>();
    private List<BlockModification> modifications = new ArrayList<>();
    private List<FloorMetadata> floors = new ArrayList<>();
    private User owner;

    public Model3D() {
    }

    public Model3D(Long id, String title, String description, List<Material> materials) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.materials = materials != null ? materials : new ArrayList<>();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public List<Material> getMaterials() {
        return materials;
    }

    public void setMaterials(List<Material> materials) {
        this.materials = materials;
    }

    public List<WallSegment> getWallSegments() { return wallSegments; }
    public void setWallSegments(List<WallSegment> wallSegments) { this.wallSegments = wallSegments; }

    public List<BlockModification> getModifications() { return modifications; }
    public void setModifications(List<BlockModification> modifications) { this.modifications = modifications; }

    public List<FloorMetadata> getFloors() { return floors; }
    public void setFloors(List<FloorMetadata> floors) { this.floors = floors; }

    public User getOwner() {
        return owner;
    }

    public void setOwner(User owner) {
        this.owner = owner;
    }
}
