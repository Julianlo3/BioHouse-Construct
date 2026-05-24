package co.biohouse.monolit.infraestructure.persistence.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "models_3d")
@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class Model3DEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column
    private String city;

    @Column
    private String department;

    @Column(columnDefinition = "VARCHAR(50) DEFAULT 'Inicio'")
    private String state = "Inicio";

    @OneToMany(mappedBy = "model", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<MaterialEntity> materials = new ArrayList<>();

    @OneToMany(mappedBy = "model", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<WallSegmentEntity> wallSegments = new ArrayList<>();

    @OneToMany(mappedBy = "model", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<BlockModificationEntity> modifications = new ArrayList<>();

    @OneToMany(mappedBy = "model", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<FloorMetadataEntity> floors = new ArrayList<>();

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private UserEntity owner;

    public void addMaterial(MaterialEntity material) {
        materials.add(material);
        material.setModel(this);
    }

    public void addWallSegment(WallSegmentEntity wallSegment) {
        wallSegments.add(wallSegment);
        wallSegment.setModel(this);
    }

    public void addModification(BlockModificationEntity modification) {
        modifications.add(modification);
        modification.setModel(this);
    }

    public void addFloor(FloorMetadataEntity floor) {
        floors.add(floor);
        floor.setModel(this);
    }

}
