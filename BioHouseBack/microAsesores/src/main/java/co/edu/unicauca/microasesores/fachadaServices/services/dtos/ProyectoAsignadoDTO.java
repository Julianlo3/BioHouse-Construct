package co.edu.unicauca.microasesores.fachadaServices.services.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProyectoAsignadoDTO {
    private Long id;
    private String nombre;
    private Long usuarioId;
    private String estado;
    private Long asesorId;
    private String description;
    private String city;
    private String department;
    private String clienteNombre;
    private String clienteApellido;
    private String clienteEmail;
    private String clienteTelefono;
}
