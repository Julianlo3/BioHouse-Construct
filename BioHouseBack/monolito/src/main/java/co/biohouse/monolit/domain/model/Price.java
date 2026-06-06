package co.biohouse.monolit.domain.model;

import java.time.LocalDateTime;

public class Price {

    private int id;
    private int idClient;
    private int idModel;
    private float[] areas;
    private float price;
    private String estado;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public Price() {
    }


    public Price(int id, int idClient, int idModel, float[] areas, float price, String estado, LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.id = id;
        this.idClient = idClient;
        this.idModel = idModel;
        this.areas = areas;
        this.price = price;
        this.estado = estado;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Price(int idClient, int idModel, float[] areas, float price, String estado, LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.idClient = idClient;
        this.idModel = idModel;
        this.areas = areas;
        this.price = price;
        this.estado = estado;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public int getIdClient() {
        return idClient;
    }

    public void setIdClient(int idClient) {
        this.idClient = idClient;
    }

    public int getIdModel() {
        return idModel;
    }

    public void setIdModel(int idModel) {
        this.idModel = idModel;
    }

    public float[] getAreas() {
        return areas;
    }

    public void setAreas(float[] areas) {
        this.areas = areas;
    }

    public float getPrice() {
        return price;
    }

    public void setPrice(float price) {
        this.price = price;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }
}
