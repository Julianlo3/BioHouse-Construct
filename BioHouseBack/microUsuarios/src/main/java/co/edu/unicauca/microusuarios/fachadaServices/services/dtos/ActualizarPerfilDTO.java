package co.edu.unicauca.microusuarios.fachadaServices.services.dtos;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ActualizarPerfilDTO {
    private String nombre;
    private String apellido;
    private String telefono;
    private String departamento;
    private String municipio;
}