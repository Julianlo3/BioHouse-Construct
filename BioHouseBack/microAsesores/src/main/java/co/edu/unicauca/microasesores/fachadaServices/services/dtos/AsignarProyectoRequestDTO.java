package co.edu.unicauca.microasesores.fachadaServices.services.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AsignarProyectoRequestDTO {
    private Long asesorId;
    private Long proyectoId;
    private Long clienteId;
    private String title;
    private String description;
    private String city;
    private String department;
    private String status;
    private String clienteNombre;
    private String clienteApellido;
    private String clienteEmail;
    private String clienteTelefono;
}
