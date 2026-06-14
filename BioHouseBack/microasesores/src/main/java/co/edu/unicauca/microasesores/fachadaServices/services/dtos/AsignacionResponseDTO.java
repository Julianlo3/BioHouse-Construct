package co.edu.unicauca.microasesores.fachadaServices.services.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AsignacionResponseDTO {
    private Long id;
    private Long asesorId;
    private Long proyectoId;
    private Long clienteId;
    private LocalDateTime fechaAsignacion;
    private String estado;
}
