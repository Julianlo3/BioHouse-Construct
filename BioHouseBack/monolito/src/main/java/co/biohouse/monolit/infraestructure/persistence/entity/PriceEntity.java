package co.biohouse.monolit.infraestructure.persistence.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(name = "price")
@AllArgsConstructor
@NoArgsConstructor
public class PriceEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @Column
    private int idClient;

    @Column
    private int idModel;

    @Column
    private int numFloors;
    @Column
    private float areaTotal;
    @Column
    private float price;
@org.hibernate.annotations.CreationTimestamp // Genera automáticamente la fecha al insertar
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    @org.hibernate.annotations.UpdateTimestamp // Genera automáticamente la fecha al actualizar
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;



}
