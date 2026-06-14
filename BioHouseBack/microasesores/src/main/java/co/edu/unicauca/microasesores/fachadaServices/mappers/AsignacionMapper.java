package co.edu.unicauca.microasesores.fachadaServices.mappers;

import co.edu.unicauca.microasesores.capaAccesoADatos.models.Asignacion;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.AsignacionResponseDTO;
import org.springframework.stereotype.Component;

@Component
public class AsignacionMapper {

    public AsignacionResponseDTO toResponseDTO(Asignacion a) {
        return new AsignacionResponseDTO(
                a.getId(),
                a.getAsesorId(),
                a.getProyectoId(),
                a.getClienteId(),
                a.getFechaAsignacion(),
                a.getEstado().toString()
        );
    }
}
