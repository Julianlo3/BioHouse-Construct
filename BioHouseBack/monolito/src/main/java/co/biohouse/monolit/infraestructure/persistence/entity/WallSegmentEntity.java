package co.biohouse.monolit.infraestructure.persistence.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "wall_segments")
public class WallSegmentEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "start_x", nullable = false)
    private double startX;

    @Column(name = "start_z", nullable = false)
    private double startZ;

    @Column(name = "direction", nullable = false)
    private String direction;

    @Column(name = "block_count", nullable = false)
    private int blockCount;

    @Column(name = "block_size")
    private String blockSize;

    @Column(name = "floor_level", nullable = false)
    private int floorLevel;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "model_id", nullable = false)
    private Model3DEntity model;

    public WallSegmentEntity() {
        this.blockSize = "full";
        this.blockCount = 1;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public double getStartX() { return startX; }
    public void setStartX(double startX) { this.startX = startX; }
    public double getStartZ() { return startZ; }
    public void setStartZ(double startZ) { this.startZ = startZ; }
    public String getDirection() { return direction; }
    public void setDirection(String direction) { this.direction = direction; }
    public int getBlockCount() { return blockCount; }
    public void setBlockCount(int blockCount) { this.blockCount = blockCount; }
    public String getBlockSize() { return blockSize; }
    public void setBlockSize(String blockSize) { this.blockSize = blockSize; }
    public int getFloorLevel() { return floorLevel; }
    public void setFloorLevel(int floorLevel) { this.floorLevel = floorLevel; }
    public Model3DEntity getModel() { return model; }
    public void setModel(Model3DEntity model) { this.model = model; }
}
