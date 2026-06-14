package co.edu.unicauca.microasesores.capaAccesoADatos.models;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "asesores")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Asesor {

    @Id
    private Long id;

    private String nombre;

    private String apellido;

    private String departamento;

    private String municipio;

    @Column(nullable = false, unique = true)
    private String email;

    private String telefono;

    private Boolean estado;
}