package co.edu.unicauca.microasesores.fachadaServices.services;

import co.edu.unicauca.microasesores.capaAccesoADatos.models.Asignacion;
import co.edu.unicauca.microasesores.capaAccesoADatos.models.EstadoAsignacion;
import co.edu.unicauca.microasesores.capaAccesoADatos.repositories.AsesorRepository;
import co.edu.unicauca.microasesores.capaAccesoADatos.repositories.AsignacionRepository;
import co.edu.unicauca.microasesores.fachadaServices.mappers.AsignacionMapper;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.AsignacionResponseDTO;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.AsignarProyectoRequestDTO;
import co.edu.unicauca.microasesores.infra.exceptions.BadRequestException;
import co.edu.unicauca.microasesores.infra.exceptions.ConflictException;
import co.edu.unicauca.microasesores.infra.exceptions.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AsignacionServiceImpl implements AsignacionService {

    private final AsignacionRepository asignacionRepository;
    private final AsesorRepository asesorRepository;
    private final AsignacionMapper asignacionMapper;

    public AsignacionServiceImpl(
            AsignacionRepository asignacionRepository,
            AsesorRepository asesorRepository,
            AsignacionMapper asignacionMapper
    ) {
        this.asignacionRepository = asignacionRepository;
        this.asesorRepository = asesorRepository;
        this.asignacionMapper = asignacionMapper;
    }

    @Override
    @Transactional
    public AsignacionResponseDTO asignarProyecto(AsignarProyectoRequestDTO request) {
        if (request.getAsesorId() == null || request.getProyectoId() == null) {
            throw new BadRequestException("asesorId y proyectoId son obligatorios");
        }

        if (!asesorRepository.existsById(request.getAsesorId())) {
            throw new ResourceNotFoundException("Asesor no encontrado");
        }

        asignacionRepository.findByProyectoIdAndEstado(request.getProyectoId(), EstadoAsignacion.ACTIVA)
                .ifPresent(actual -> {
                    if (actual.getAsesorId().equals(request.getAsesorId())) {
                        throw new ConflictException("El proyecto ya está asignado a este asesor");
                    }
                    actual.setEstado(EstadoAsignacion.INACTIVA);
                    asignacionRepository.save(actual);
                });

        Asignacion asignacion = Asignacion.builder()
                .asesorId(request.getAsesorId())
                .proyectoId(request.getProyectoId())
                .clienteId(request.getClienteId())
                .fechaAsignacion(LocalDateTime.now())
                .estado(EstadoAsignacion.ACTIVA)
                .build();

        Asignacion guardada = asignacionRepository.save(asignacion);
        return asignacionMapper.toResponseDTO(guardada);
    }

    @Override
    @Transactional
    public void desasignarProyecto(Long proyectoId) {
        Asignacion activa = asignacionRepository.findByProyectoIdAndEstado(proyectoId, EstadoAsignacion.ACTIVA)
                .orElseThrow(() -> new ResourceNotFoundException("No hay asignación activa para este proyecto"));

        activa.setEstado(EstadoAsignacion.INACTIVA);
        asignacionRepository.save(activa);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AsignacionResponseDTO> listarAsignacionesActivas() {
        return asignacionRepository.findByEstado(EstadoAsignacion.ACTIVA)
                .stream()
                .map(asignacionMapper::toResponseDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AsignacionResponseDTO obtenerAsignacionActivaPorProyecto(Long proyectoId) {
        return asignacionRepository.findByProyectoIdAndEstado(proyectoId, EstadoAsignacion.ACTIVA)
                .map(asignacionMapper::toResponseDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Proyecto sin asesor asignado"));
    }

    @Override
    @Transactional(readOnly = true)
    public List<AsignacionResponseDTO> listarProyectosPorAsesor(Long asesorId) {
        if (!asesorRepository.existsById(asesorId)) {
            throw new ResourceNotFoundException("Asesor no encontrado");
        }

        return asignacionRepository.findByAsesorId(asesorId).stream()
                .filter(a -> EstadoAsignacion.ACTIVA.equals(a.getEstado()))
                .map(asignacionMapper::toResponseDTO)
                .toList();
    }
}
