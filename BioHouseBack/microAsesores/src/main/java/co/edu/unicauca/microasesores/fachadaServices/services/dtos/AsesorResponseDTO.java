package co.edu.unicauca.microasesores.fachadaServices.services.dtos;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AsesorResponseDTO {

    private Long id;

    private String nombre;

    private String apellido;

    private String email;

    private String telefono;

    private Boolean estado;

    private String departamento;

    private String municipio;

}
