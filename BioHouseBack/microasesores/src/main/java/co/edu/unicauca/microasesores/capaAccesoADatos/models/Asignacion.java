package co.edu.unicauca.microasesores.capaAccesoADatos.models;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "asignaciones")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Asignacion {
    @Id
    @GeneratedValue
    private Long id;

    private Long asesorId;

    private Long proyectoId;

    private Long clienteId;

    private LocalDateTime fechaAsignacion;

    @Enumerated(EnumType.STRING)
    private EstadoAsignacion estado;
}
