package co.edu.unicauca.microasesores.fachadaServices.services;

import co.edu.unicauca.microasesores.capaAccesoADatos.models.Asignacion;
import co.edu.unicauca.microasesores.capaAccesoADatos.models.Proyecto;
import co.edu.unicauca.microasesores.capaAccesoADatos.repositories.AsignacionRepository;
import co.edu.unicauca.microasesores.capaAccesoADatos.repositories.ProyectoRepository;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.ProyectoAsignadoDTO;
import co.edu.unicauca.microasesores.infra.exceptions.BadRequestException;
import co.edu.unicauca.microasesores.infra.exceptions.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ProyectoServiceImpl implements ProyectoService {

    private final ProyectoRepository proyectoRepository;
    private final AsignacionRepository asignacionRepository;

    @Override
    @Transactional
    public ProyectoAsignadoDTO actualizarEstado(Long proyectoId, String status) {
        if (status == null || status.isBlank()) {
            throw new BadRequestException("El estado es obligatorio");
        }

        Asignacion asignacion = asignacionRepository
                .findByProyectoIdAndEstado(proyectoId, AsignacionServiceImpl.ESTADO_ACTIVA)
                .orElseThrow(() -> new ResourceNotFoundException("No hay asignación activa para este proyecto"));

        Proyecto proyecto = proyectoRepository.findById(proyectoId)
                .orElseGet(() -> proyectoRepository.save(
                        Proyecto.builder()
                                .projectId(proyectoId)
                                .clientId(asignacion.getClienteId())
                                .status("Pendiente")
                                .build()
                ));

        proyecto.setStatus(status.trim());
        proyectoRepository.save(proyecto);

        return toProyectoAsignado(asignacion, proyecto);
    }

    private ProyectoAsignadoDTO toProyectoAsignado(Asignacion asignacion, Proyecto proyecto) {
        Long usuarioId = asignacion.getClienteId() != null
                ? asignacion.getClienteId()
                : proyecto.getClientId();

        return new ProyectoAsignadoDTO(
                proyecto.getProjectId(),
                proyecto.getTitle() != null ? proyecto.getTitle() : "Proyecto #" + proyecto.getProjectId(),
                usuarioId,
                proyecto.getStatus(),
                asignacion.getAsesorId(),
                proyecto.getDescription(),
                proyecto.getCity(),
                proyecto.getDepartment(),
                proyecto.getClientNombre(),
                proyecto.getClientApellido(),
                proyecto.getClientEmail(),
                proyecto.getClientTelefono()
        );
    }
}
