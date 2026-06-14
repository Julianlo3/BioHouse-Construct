package co.edu.unicauca.microusuarios.fachadaServices.services.dtos;

import lombok.Data;

@Data
public class CompletarPerfilDTO {
    private String nombre;
    private String apellido;
    private String telefono;
    private String departamento;
    private String municipio;
}
