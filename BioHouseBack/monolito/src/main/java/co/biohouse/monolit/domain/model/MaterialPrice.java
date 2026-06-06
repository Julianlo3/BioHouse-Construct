package co.biohouse.monolit.domain.model;

import java.time.LocalDateTime;
import java.util.UUID;

// Modelo para los precios de los materiales

public class MaterialPrice {
    private UUID uuid;
    private String typeMaterial;
    private String description;
    private Double price;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public MaterialPrice(UUID uuid, String typeMaterial, String description, Double price) {
        this.uuid = uuid;
        this.typeMaterial = typeMaterial;
        this.description = description;
        this.price = price;
    }

    public MaterialPrice(UUID uuid, String typeMaterial, String description, Double price, LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.uuid = uuid;
        this.typeMaterial = typeMaterial;
        this.description = description;
        this.price = price;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public MaterialPrice() {
    }

    public void setUuid(UUID uuid) {
        this.uuid = uuid;
    }
    // Getters and setters
    public UUID getUuid() {
        return uuid;
    }

    public String getTypeMaterial() {
        return typeMaterial;
    }

    public void setTypeMaterial(String typeMaterial) {
        this.typeMaterial = typeMaterial;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
