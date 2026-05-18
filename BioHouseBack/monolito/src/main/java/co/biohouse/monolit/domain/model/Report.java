package co.biohouse.monolit.domain.model;

public class Report {

    private Long id;
    private int numFloors;
    private float areaTotal;

    
    public Report(){
        
    }

    public Report(Long id, int numFloors, long areaTotal) {
        this.id = id;
        this.numFloors = numFloors;
        this.areaTotal = areaTotal;
    }
    public Long getId() {
        return id;
    }
    public void setId(Long id) {
        this.id = id;
    }
    public int getNumFloors() {
        return numFloors;
    }
    public void setNumFloors(int numFloors) {
        this.numFloors = numFloors;
    }
    public float getAreaTotal() {
        return areaTotal;
    }
    public void setAreaTotal(long areaTotal) {
        this.areaTotal = areaTotal;
    }


    
}
