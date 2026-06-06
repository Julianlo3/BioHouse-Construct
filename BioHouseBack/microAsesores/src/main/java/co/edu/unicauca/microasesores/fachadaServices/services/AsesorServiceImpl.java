package co.edu.unicauca.microasesores.fachadaServices.services;

import co.edu.unicauca.microasesores.capaAccesoADatos.models.Asesor;
import co.edu.unicauca.microasesores.capaAccesoADatos.repositories.AsesorRepository;
import co.edu.unicauca.microasesores.fachadaServices.mappers.AsesorMapper;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.ActualizarAsesorDTO;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.AsesorResponseDTO;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.RegistroAsesorDTO;
import co.edu.unicauca.microasesores.infra.client.AsesorUsuarioClient;
import co.edu.unicauca.microasesores.infra.exceptions.ConflictException;
import co.edu.unicauca.microasesores.infra.exceptions.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AsesorServiceImpl implements AsesorService {

    private final AsesorRepository asesorRepository;
    private final AsesorMapper asesorMapper;
    private final AsesorUsuarioClient asesorUsuarioClient;

    public AsesorServiceImpl(
            AsesorRepository asesorRepository,
            AsesorMapper asesorMapper,
            AsesorUsuarioClient asesorUsuarioClient
    ) {
        this.asesorRepository = asesorRepository;
        this.asesorMapper = asesorMapper;
        this.asesorUsuarioClient = asesorUsuarioClient;
    }

    @Override
    @Transactional
    public void crearAsesor(RegistroAsesorDTO dto) {

        // Evitar duplicados
        if (asesorRepository.existsById(dto.getId())) {
            throw  new ConflictException("Asesor ya registrado");
        }

        // Evitar duplicados
        if (asesorRepository.existsByEmail(dto.getEmail())) {
            throw  new ConflictException("Asesor ya registrado");
        }

        Asesor asesor = new Asesor();

        asesor.setId(dto.getId());
        asesor.setNombre(dto.getNombre());
        asesor.setApellido(dto.getApellido());
        asesor.setEmail(dto.getEmail());
        asesor.setTelefono(dto.getTelefono());
        asesor.setDepartamento(dto.getDepartamento());
        asesor.setMunicipio(dto.getMunicipio());
        asesor.setEstado(dto.getEstado());

        asesorRepository.save(asesor);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AsesorResponseDTO> listarAsesores() {

        return asesorRepository.findAll()
                .stream()
                .map(asesor -> new AsesorResponseDTO(
                        asesor.getId(),
                        asesor.getNombre(),
                        asesor.getApellido(),
                        asesor.getEmail(),
                        asesor.getTelefono(),
                        asesor.getEstado(),
                        asesor.getDepartamento(),
                        asesor.getMunicipio()

                ))
                .toList();
    }

    @Override
    @Transactional
    public void cambiarDisponibilidad(Long id, Boolean estado) {

        Asesor asesor = asesorRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Asesor no encontrado"));

        asesor.setEstado(estado);

        asesorRepository.save(asesor);
    }

    @Override
    @Transactional(readOnly = true)
    public AsesorResponseDTO getAsesorById(Long id) {
        Asesor asesor = asesorRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("El usuario con ID " + id + " no existe."));

        return asesorMapper.toAsesorResponseDTO(asesor);
    }

    @Override
    @Transactional(readOnly = true)
    public AsesorResponseDTO findByEmail(String email) {
        // 1. Buscamos en el repositorio
        Asesor asesor = asesorRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Usuario con email " + email + " no existe"));

        return asesorMapper.toAsesorResponseDTO(asesor);
    }

    @Override
    @Transactional
    public AsesorResponseDTO actualizarAsesor(Long id, ActualizarAsesorDTO dto) {

        Asesor asesor = asesorRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Asesor no encontrado"));

        if (dto.getNombre() != null && !dto.getNombre().isBlank()) {
            asesor.setNombre(dto.getNombre());
        }

        if (dto.getApellido() != null && !dto.getApellido().isBlank()) {
            asesor.setApellido(dto.getApellido());
        }

        if (dto.getTelefono() != null && !dto.getTelefono().isBlank()) {
            asesor.setTelefono(dto.getTelefono());
        }

        if (dto.getDepartamento() != null && !dto.getDepartamento().isBlank()) {
            asesor.setDepartamento(dto.getDepartamento());
        }

        if (dto.getMunicipio() != null && !dto.getMunicipio().isBlank()) {
            asesor.setMunicipio(dto.getMunicipio());
        }

        Asesor saved = asesorRepository.save(asesor);

        dto.setId(id);

        // Llamada al microservicio de usuarios
        asesorUsuarioClient.actualizarAsesor(dto);

        return asesorMapper.toAsesorResponseDTO(saved);
    }

}