package co.edu.unicauca.microasesores.capaAccesoADatos.models;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "proyectos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Proyecto {
    @Id
    private Long projectId;

    private Long clientId;

    private String status;
}
