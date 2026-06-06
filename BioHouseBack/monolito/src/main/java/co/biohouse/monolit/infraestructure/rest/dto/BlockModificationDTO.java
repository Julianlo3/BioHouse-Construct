package co.biohouse.monolit.infraestructure.rest.dto;

public class BlockModificationDTO {
    private String type;
    private double positionX, positionY, positionZ;
    private String blockSize;
    private double rotationY;
    private int floorLevel;

    public BlockModificationDTO() {
        this.blockSize = "full";
    }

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
}
