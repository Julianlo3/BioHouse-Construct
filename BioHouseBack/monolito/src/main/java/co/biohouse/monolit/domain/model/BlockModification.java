package co.biohouse.monolit.domain.model;

public class BlockModification {
    private String type;
    private double positionX, positionY, positionZ;
    private String blockSize;
    private double rotationY;
    private int floorLevel;

    public BlockModification() {
        this.blockSize = "full";
    }

    public BlockModification(String type, double positionX, double positionY, double positionZ, String blockSize, double rotationY, int floorLevel) {
        this.type = type;
        this.positionX = positionX;
        this.positionY = positionY;
        this.positionZ = positionZ;
        this.blockSize = blockSize;
        this.rotationY = rotationY;
        this.floorLevel = floorLevel;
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
