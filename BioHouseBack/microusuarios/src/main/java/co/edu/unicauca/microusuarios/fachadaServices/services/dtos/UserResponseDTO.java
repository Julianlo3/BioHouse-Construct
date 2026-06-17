package co.edu.unicauca.microusuarios.fachadaServices.services.dtos;

import co.edu.unicauca.microusuarios.capaAccesoADatos.modelos.Role;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UserResponseDTO {
    private Long id;
    private String auth0Id;
    private String email;
    private String nombre;
    private String apellido;
    private String telefono;
    private String imagenUrl;
    private String departamento;
    private String municipio;
    private Role role;
    private LocalDateTime fechaRegistro;
    private LocalDateTime ultimaSesion;
    private Boolean estado;
}