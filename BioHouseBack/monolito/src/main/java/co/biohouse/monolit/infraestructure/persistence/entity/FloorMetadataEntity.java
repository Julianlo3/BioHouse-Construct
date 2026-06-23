package co.biohouse.monolit.infraestructure.persistence.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "floor_metadata")
public class FloorMetadataEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "floor_level", nullable = false)
    private int level;

    @Column(name = "walls_built", nullable = false)
    private boolean wallsBuilt;

    @Column(name = "has_floor_slab", nullable = false)
    private boolean hasFloorSlab;

    @Column(name = "has_ceiling_slab", nullable = false)
    private boolean hasCeilingSlab;

    @Column(name = "roof_type")
    private String roofType;

    @Column(name = "opacity", nullable = false)
    private double opacity;

    @Column(name = "area", nullable = false)
    private double area;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "model_id", nullable = false)
    private Model3DEntity model;

    public FloorMetadataEntity() {
        this.opacity = 1.0;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public int getLevel() { return level; }
    public void setLevel(int level) { this.level = level; }
    public boolean isWallsBuilt() { return wallsBuilt; }
    public void setWallsBuilt(boolean wallsBuilt) { this.wallsBuilt = wallsBuilt; }
    public boolean isHasFloorSlab() { return hasFloorSlab; }
    public void setHasFloorSlab(boolean hasFloorSlab) { this.hasFloorSlab = hasFloorSlab; }
    public boolean isHasCeilingSlab() { return hasCeilingSlab; }
    public void setHasCeilingSlab(boolean hasCeilingSlab) { this.hasCeilingSlab = hasCeilingSlab; }
    public String getRoofType() { return roofType; }
    public void setRoofType(String roofType) { this.roofType = roofType; }
    public double getOpacity() { return opacity; }
    public void setOpacity(double opacity) { this.opacity = opacity; }
    public double getArea() { return area; }
    public void setArea(double area) { this.area = area; }
    public Model3DEntity getModel() { return model; }
    public void setModel(Model3DEntity model) { this.model = model; }
}
