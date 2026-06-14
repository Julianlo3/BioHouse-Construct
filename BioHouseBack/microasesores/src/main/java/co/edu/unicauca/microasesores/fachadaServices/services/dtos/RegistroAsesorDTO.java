package co.edu.unicauca.microasesores.fachadaServices.services.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class RegistroAsesorDTO {
    Long id;
    String nombre;
    String apellido;
    String email;
    String telefono;
    Boolean estado;
    String departamento;
    String municipio;
}

