package co.biohouse.monolit.domain.model;

// Representa Metadata de un piso en el modelo3D

public class FloorMetadata {
    private int level;
    private boolean wallsBuilt;
    private boolean hasFloorSlab;
    private boolean hasCeilingSlab;
    private String roofType;
    private double opacity;
    private double area;

    public FloorMetadata() {
        this.opacity = 1.0;
    }

    public FloorMetadata(int level, boolean wallsBuilt, boolean hasFloorSlab, boolean hasCeilingSlab, double opacity, double area) {
        this.level = level;
        this.wallsBuilt = wallsBuilt;
        this.hasFloorSlab = hasFloorSlab;
        this.hasCeilingSlab = hasCeilingSlab;
        this.opacity = opacity;
        this.area = area;
    }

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
}
