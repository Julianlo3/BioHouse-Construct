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

    private String title;

    private String description;

    private String city;

    private String department;

    private String clientNombre;

    private String clientApellido;

    private String clientEmail;

    private String clientTelefono;
}
