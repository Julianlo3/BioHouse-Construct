package co.edu.unicauca.microasesores.fachadaServices.mappers;

import co.edu.unicauca.microasesores.capaAccesoADatos.models.Asesor;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.AsesorResponseDTO;
import org.springframework.stereotype.Component;

@Component
public class AsesorMapper {

    public AsesorResponseDTO toAsesorResponseDTO(Asesor u) {
        return new AsesorResponseDTO(
                u.getId(),
                u.getNombre(),
                u.getApellido(),
                u.getEmail(),
                u.getTelefono(),
                u.getEstado(),
                u.getDepartamento(),
                u.getMunicipio()
        );
    }
}
