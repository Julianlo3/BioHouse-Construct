package co.biohouse.monolit.domain.model;

public class Report {

    private Long id;
    private int numFloors;
    private float areaTotal;
    private float price;

    public Report() {

    }

    public Report( int numFloors, float areaTotal, float price) {
        this.numFloors = numFloors;
        this.areaTotal = areaTotal;
        this.price = price;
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

    public void setAreaTotal(float areaTotal) {
        this.areaTotal = areaTotal;
    }

    public double getPrice() {
        return price;
    }

    public void setPrice(float price) {
        this.price = price;
    }

}
