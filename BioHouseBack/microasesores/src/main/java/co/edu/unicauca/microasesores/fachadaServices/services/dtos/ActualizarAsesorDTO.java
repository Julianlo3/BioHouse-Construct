package co.edu.unicauca.microasesores.fachadaServices.services.dtos;

import lombok.Data;

@Data
public class ActualizarAsesorDTO {

    private Long id;

    private String nombre;

    private String apellido;

    private String telefono;

    private String departamento;

    private String municipio;
}