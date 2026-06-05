package co.edu.unicauca.microasesores.fachadaServices.services;

import co.edu.unicauca.microasesores.fachadaServices.services.dtos.AsignacionResponseDTO;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.AsignarProyectoRequestDTO;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.ProyectoAsignadoDTO;

import java.util.List;

public interface AsignacionService {

    AsignacionResponseDTO asignarProyecto(AsignarProyectoRequestDTO request);

    void desasignarProyecto(Long proyectoId);

    List<AsignacionResponseDTO> listarAsignacionesActivas();

    AsignacionResponseDTO obtenerAsignacionActivaPorProyecto(Long proyectoId);

    List<ProyectoAsignadoDTO> listarProyectosPorAsesor(Long asesorId);
}
