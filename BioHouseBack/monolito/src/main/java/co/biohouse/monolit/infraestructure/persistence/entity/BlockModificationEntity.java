package co.biohouse.monolit.infraestructure.persistence.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "block_modifications")
public class BlockModificationEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "type", nullable = false)
    private String type;

    @Column(name = "pos_x", nullable = false)
    private double positionX;

    @Column(name = "pos_y", nullable = false)
    private double positionY;

    @Column(name = "pos_z", nullable = false)
    private double positionZ;

    @Column(name = "block_size")
    private String blockSize;

    @Column(name = "rot_y", nullable = false)
    private double rotationY;

    @Column(name = "floor_level", nullable = false)
    private int floorLevel;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "model_id", nullable = false)
    private Model3DEntity model;

    public BlockModificationEntity() {
        this.blockSize = "full";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public double getPositionX() { return positionX; }
    public void setPositionX(double positionX) { this.positionX = positionX; }
    public double getPositionY() { return positionY; }
    public void setPositionY(double positionY) { this.positionY = positionY; }
    public double getPositionZ() { return positionZ; }
    public void setPositionZ(double positionZ) { this.positionZ = positionZ; }
    public String getBlockSize() { return blockSize; }
    public void setBlockSize(String blockSize) { this.blockSize = blockSize; }
    public double getRotationY() { return rotationY; }
    public void setRotationY(double rotationY) { this.rotationY = rotationY; }
    public int getFloorLevel() { return floorLevel; }
    public void setFloorLevel(int floorLevel) { this.floorLevel = floorLevel; }
    public Model3DEntity getModel() { return model; }
    public void setModel(Model3DEntity model) { this.model = model; }
}
