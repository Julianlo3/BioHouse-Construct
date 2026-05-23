package co.biohouse.monolit.infraestructure.rest.dto;

public class WallSegmentDTO {
    private double startX, startZ;
    private String direction;
    private int blockCount;
    private String blockSize;
    private int floorLevel;

    public WallSegmentDTO() {
        this.blockSize = "full";
        this.blockCount = 1;
    }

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
}
