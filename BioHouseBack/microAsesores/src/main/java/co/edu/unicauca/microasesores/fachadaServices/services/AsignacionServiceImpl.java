package co.edu.unicauca.microasesores.fachadaServices.services;

import co.edu.unicauca.microasesores.capaAccesoADatos.models.Asignacion;
import co.edu.unicauca.microasesores.capaAccesoADatos.models.Proyecto;
import co.edu.unicauca.microasesores.capaAccesoADatos.repositories.AsesorRepository;
import co.edu.unicauca.microasesores.capaAccesoADatos.repositories.AsignacionRepository;
import co.edu.unicauca.microasesores.capaAccesoADatos.repositories.ProyectoRepository;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.AsignacionResponseDTO;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.AsignarProyectoRequestDTO;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.ProyectoAsignadoDTO;
import co.edu.unicauca.microasesores.infra.exceptions.BadRequestException;
import co.edu.unicauca.microasesores.infra.exceptions.ConflictException;
import co.edu.unicauca.microasesores.infra.exceptions.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AsignacionServiceImpl implements AsignacionService {

    public static final String ESTADO_ACTIVA = "ACTIVA";
    public static final String ESTADO_INACTIVA = "INACTIVA";

    private final AsignacionRepository asignacionRepository;
    private final AsesorRepository asesorRepository;
    private final ProyectoRepository proyectoRepository;

    @Override
    @Transactional
    public AsignacionResponseDTO asignarProyecto(AsignarProyectoRequestDTO request) {
        if (request.getAsesorId() == null || request.getProyectoId() == null) {
            throw new BadRequestException("asesorId y proyectoId son obligatorios");
        }

        if (!asesorRepository.existsById(request.getAsesorId())) {
            throw new ResourceNotFoundException("Asesor no encontrado");
        }

        asignacionRepository.findByProyectoIdAndEstado(request.getProyectoId(), ESTADO_ACTIVA)
                .ifPresent(actual -> {
                    if (actual.getAsesorId().equals(request.getAsesorId())) {
                        throw new ConflictException("El proyecto ya está asignado a este asesor");
                    }
                    actual.setEstado(ESTADO_INACTIVA);
                    asignacionRepository.save(actual);
                });

        upsertProyectoSnapshot(request);

        Asignacion asignacion = Asignacion.builder()
                .asesorId(request.getAsesorId())
                .proyectoId(request.getProyectoId())
                .clienteId(request.getClienteId())
                .fechaAsignacion(LocalDateTime.now())
                .estado(ESTADO_ACTIVA)
                .build();

        Asignacion guardada = asignacionRepository.save(asignacion);
        return toAsignacionResponse(guardada);
    }

    @Override
    @Transactional
    public void desasignarProyecto(Long proyectoId) {
        Asignacion activa = asignacionRepository.findByProyectoIdAndEstado(proyectoId, ESTADO_ACTIVA)
                .orElseThrow(() -> new ResourceNotFoundException("No hay asignación activa para este proyecto"));

        activa.setEstado(ESTADO_INACTIVA);
        asignacionRepository.save(activa);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AsignacionResponseDTO> listarAsignacionesActivas() {
        return asignacionRepository.findByEstado(ESTADO_ACTIVA)
                .stream()
                .map(this::toAsignacionResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AsignacionResponseDTO obtenerAsignacionActivaPorProyecto(Long proyectoId) {
        return asignacionRepository.findByProyectoIdAndEstado(proyectoId, ESTADO_ACTIVA)
                .map(this::toAsignacionResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Proyecto sin asesor asignado"));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProyectoAsignadoDTO> listarProyectosPorAsesor(Long asesorId) {
        if (!asesorRepository.existsById(asesorId)) {
            throw new ResourceNotFoundException("Asesor no encontrado");
        }

        return asignacionRepository.findByAsesorId(asesorId).stream()
                .filter(a -> ESTADO_ACTIVA.equals(a.getEstado()))
                .map(this::toProyectoAsignado)
                .toList();
    }

    private void upsertProyectoSnapshot(AsignarProyectoRequestDTO request) {
        Proyecto proyecto = proyectoRepository.findById(request.getProyectoId())
                .orElse(Proyecto.builder()
                        .projectId(request.getProyectoId())
                        .build());

        proyecto.setClientId(request.getClienteId());
        proyecto.setStatus(request.getStatus() != null ? request.getStatus() : "Inicio");
        proyecto.setTitle(request.getTitle());
        proyecto.setDescription(request.getDescription());
        proyecto.setCity(request.getCity());
        proyecto.setDepartment(request.getDepartment());
        proyecto.setClientNombre(request.getClienteNombre());
        proyecto.setClientApellido(request.getClienteApellido());
        proyecto.setClientEmail(request.getClienteEmail());
        proyecto.setClientTelefono(request.getClienteTelefono());

        proyectoRepository.save(proyecto);
    }

    private AsignacionResponseDTO toAsignacionResponse(Asignacion asignacion) {
        return new AsignacionResponseDTO(
                asignacion.getId(),
                asignacion.getAsesorId(),
                asignacion.getProyectoId(),
                asignacion.getClienteId(),
                asignacion.getFechaAsignacion(),
                asignacion.getEstado()
        );
    }

    private ProyectoAsignadoDTO toProyectoAsignado(Asignacion asignacion) {
        Proyecto proyecto = proyectoRepository.findById(asignacion.getProyectoId()).orElse(null);

        String nombre = proyecto != null && proyecto.getTitle() != null
                ? proyecto.getTitle()
                : "Proyecto #" + asignacion.getProyectoId();

        String estado = proyecto != null && proyecto.getStatus() != null
                ? proyecto.getStatus()
                : "Pendiente";

        Long usuarioId = asignacion.getClienteId() != null
                ? asignacion.getClienteId()
                : (proyecto != null ? proyecto.getClientId() : null);

        return new ProyectoAsignadoDTO(
                asignacion.getProyectoId(),
                nombre,
                usuarioId,
                estado,
                asignacion.getAsesorId(),
                proyecto != null ? proyecto.getDescription() : null,
                proyecto != null ? proyecto.getCity() : null,
                proyecto != null ? proyecto.getDepartment() : null,
                proyecto != null ? proyecto.getClientNombre() : null,
                proyecto != null ? proyecto.getClientApellido() : null,
                proyecto != null ? proyecto.getClientEmail() : null,
                proyecto != null ? proyecto.getClientTelefono() : null
        );
    }
}
