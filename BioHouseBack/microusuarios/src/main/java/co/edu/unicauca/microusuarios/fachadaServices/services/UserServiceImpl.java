package co.edu.unicauca.microusuarios.fachadaServices.services;

import co.edu.unicauca.microusuarios.capaAccesoADatos.modelos.Role;
import co.edu.unicauca.microusuarios.capaAccesoADatos.modelos.User;
import co.edu.unicauca.microusuarios.capaAccesoADatos.repositories.UserRepository;
import co.edu.unicauca.microusuarios.fachadaServices.mappers.UserMapper;
import co.edu.unicauca.microusuarios.fachadaServices.services.dtos.*;
import co.edu.unicauca.microusuarios.infra.clients.AsesorClient;
import co.edu.unicauca.microusuarios.infra.clients.Auth0Client;
import co.edu.unicauca.microusuarios.infra.exceptions.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class UserServiceImpl implements UserService{

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final Auth0Client auth0Client;
    private final AsesorClient asesorClient;

    public UserServiceImpl(
            UserRepository userRepository,
            UserMapper userMapper,
            Auth0Client auth0Client,
            AsesorClient asesorClient
    ) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
        this.auth0Client = auth0Client;
        this.asesorClient = asesorClient;
    }

    // ----------------------------------------------------
    // SYNCHRONIZATION (Login/Registro unificado con Auth0)
    // ----------------------------------------------------
    @Override
    @Transactional
    public UserResponseDTO sincronizarUsuario(RegistroUsuarioAuth0DTO dto, String auth0Id, List<String> rolesAuth0) {

        // 1. Buscamos si ya existe por email
        Optional<User> existingUserOpt = userRepository.findByEmail(dto.getEmail());
        User user;

        // 2. Determinamos qué rol dice Auth0 que tiene este usuario
        Role rolDesdeAuth0 = Role.CLIENTE;
        if (rolesAuth0.contains("admin") || rolesAuth0.contains("ADMIN")) {
            rolDesdeAuth0 = Role.ADMIN;
        } else if (rolesAuth0.contains("asesor") || rolesAuth0.contains("ASESOR")) {
            rolDesdeAuth0 = Role.ASESOR;
        }

        // 3. Lógica del nombre
        String nombreAUsar = dto.getNombre();
        if (nombreAUsar == null || nombreAUsar.trim().isEmpty()) {
            nombreAUsar = dto.getEmail();
        }

        if (existingUserOpt.isPresent()) {
            // =================================================================
            // CASO 1: El usuario YA EXISTE (Pre-registro Admin o login previo)
            // =================================================================
            user = existingUserOpt.get();

            if (user.getAuth0Id() != null && !user.getAuth0Id().equals(auth0Id)) {
                throw new ConflictException("El email ya está vinculado a otra cuenta Auth0");
            }

            // --- CORRECCIÓN CRÍTICA AQUÍ ---
            // Si el usuario en la BD ya tiene un rol importante (ASESOR o ADMIN),
            // y Auth0 nos dice que es CLIENTE (o nada), RESPETA EL ROL DE LA BD.
            // Solo actualizamos el rol si en la BD es CLIENTE (así permitimos ascensos futuros).
            if (user.getRole() == Role.CLIENTE) {
                user.setRole(rolDesdeAuth0);
            }
            // Nota: Si en BD es ASESOR y Auth0 dice CLIENTE -> Se queda como ASESOR.
            // -------------------------------

            // Vinculamos la cuenta Auth0 si no estaba vinculada
            if (user.getAuth0Id() == null || !user.getAuth0Id().equals(auth0Id)) {
                user.setAuth0Id(auth0Id);
            }

            // Actualizamos datos básicos solo si vienen en el login y están vacíos en BD
            // (Opcional: puedes decidir sobrescribir siempre la imagen si quieres)
            if (dto.getImagenUrl() != null) {
                user.setImagenUrl(dto.getImagenUrl());
            }

            // No sobrescribas nombre o teléfono si ya existen en BD (preserva lo que puso el Admin)
            if ((user.getNombre() == null || user.getNombre().isEmpty()) && nombreAUsar != null) {
                user.setNombre(nombreAUsar);
            }
            if ((user.getApellido() == null || user.getApellido().isEmpty()) && dto.getApellido() != null) {
                user.setApellido(dto.getApellido());
            }
            if ((user.getTelefono() == null || user.getTelefono().isEmpty()) && dto.getTelefono() != null) {
                user.setTelefono(dto.getTelefono());
            }

            if ((user.getDepartamento() == null || user.getDepartamento().isBlank())
                    && dto.getDepartamento() != null) {
                user.setDepartamento(dto.getDepartamento());
            }

            if ((user.getMunicipio() == null || user.getMunicipio().isBlank())
                    && dto.getMunicipio() != null) {
                user.setMunicipio(dto.getMunicipio());
            }

        } else {
            // =================================================================
            // CASO 2: Usuario NUEVO (Registro real desde cero)
            // =================================================================
            user = User.builder()
                    .email(dto.getEmail())
                    .nombre(nombreAUsar)
                    .apellido(dto.getApellido() != null ? dto.getApellido() : " ")
                    .imagenUrl(dto.getImagenUrl())
                    .auth0Id(auth0Id)
                    .role(rolDesdeAuth0) // Aquí sí usamos lo que diga Auth0 o Cliente por defecto
                    .estado(true)
                    .telefono(dto.getTelefono())
                    .departamento(dto.getDepartamento())
                    .municipio(dto.getMunicipio())
                    .ultimaSesion(LocalDateTime.now())
                    .build();
        }

        user.setUltimaSesion(LocalDateTime.now());
        User saved = userRepository.save(user);

        // Novedad: Sincronizar con microAsesores si el usuario es ASESOR
        if (saved.getRole() == Role.ASESOR) {
            try {
                RegistroAsesorDTO peticionAsesor = new RegistroAsesorDTO(
                        saved.getId(),
                        saved.getNombre(),
                        saved.getApellido(),
                        saved.getEmail(),
                        saved.getTelefono(),
                        saved.getEstado(),
                        saved.getDepartamento(),
                        saved.getMunicipio()
                );
                asesorClient.crearAsesor(peticionAsesor);
            } catch (Exception e) {
                System.out.println("Error o el asesor ya existe en microAsesores: " + e.getMessage());
            }
        }

        return userMapper.toUserResponseDTO(saved);
    }

    // -----------------------------------------
    // Registrar Asesor(admin)
    // -----------------------------------------
    @Override
    @Transactional
    public AsesorResponseDTO registrarAsesor(RegistroAsesorDTO dto) {
        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new ConflictException("El correo ya está registrado");
        }

        // Creamos el asesor SIN contraseña y SIN auth0Id todavía.
        // Cuando el asesor entre por primera vez con ese correo, el metodo sincronizarUsuario
        // encontrará este registro y le pegará el Auth0Id.
        User asesor = User.builder()
                .nombre(dto.getNombre())
                .apellido(dto.getApellido())
                .email(dto.getEmail())
                .telefono(dto.getTelefono())
                .departamento(dto.getDepartamento())
                .municipio(dto.getMunicipio())
                .role(Role.ASESOR)
                .estado(true)
                .build();

        User saved = userRepository.save(asesor);

        // Mapeos y llamada a microservicio externo
        AsesorResponseDTO respuestaUsuarios = userMapper.toAsesorResponseDTO(saved);


        //LOGICA PARA PODER ENVIAR A MicroASESOR
        RegistroAsesorDTO peticionAsesor = new RegistroAsesorDTO(
                respuestaUsuarios.getId(),
                respuestaUsuarios.getNombre(),
                respuestaUsuarios.getApellido(),
                respuestaUsuarios.getEmail(),
                respuestaUsuarios.getTelefono(),
                respuestaUsuarios.getEstado(),
                respuestaUsuarios.getDepartamento(),
                respuestaUsuarios.getMunicipio()
        );

        asesorClient.crearAsesor(peticionAsesor);

        return respuestaUsuarios;
    }

    @Override
    public UserResponseDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("El usuario con ID " + id + " no existe."));

        return userMapper.toUserResponseDTO(user);
    }

    @Override
    public List<UserResponseDTO> listarClientes() {
        return userRepository.findByRole(Role.CLIENTE)
                .stream()
                .map(userMapper::toUserResponseDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponseDTO findByEmail(String email) {
        // 1. Buscamos en el repositorio
        User userEntity = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Usuario con email " + email + " no existe"));

        UserResponseDTO UsuarioToDto = userMapper.toUserResponseDTO(userEntity);

        // 2. Mapeamos a DTO
        return UsuarioToDto;
    }

    @Override
    @Transactional
    public UserResponseDTO completarPerfil(CompletarPerfilDTO dto, String auth0Id) {

        User user = userRepository.findByAuth0Id(auth0Id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        // 🔥 Actualizamos SOLO lo que venga
        if (dto.getNombre() != null && !dto.getNombre().isBlank()) {
            user.setNombre(dto.getNombre());
        }

        if (dto.getApellido() != null && !dto.getApellido().isBlank()) {
            user.setApellido(dto.getApellido());
        }

        if (dto.getTelefono() != null && !dto.getTelefono().isBlank()) {
            user.setTelefono(dto.getTelefono());
        }

        if (dto.getDepartamento() != null && !dto.getDepartamento().isBlank()) {
            user.setDepartamento(dto.getDepartamento());
        }

        if (dto.getMunicipio() != null && !dto.getMunicipio().isBlank()) {
            user.setMunicipio(dto.getMunicipio());
        }

        User saved = userRepository.save(user);

        return userMapper.toUserResponseDTO(saved);
    }

    @Override
    @Transactional
    public UserResponseDTO cambiarEstado(Long id, Boolean estado) {
        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Usuario con ID " + id + " no existe"));

        user.setEstado(estado);

        User saved = userRepository.save(user);

        return userMapper.toUserResponseDTO(saved);
    }

    @Override
    public void enviarCambioContrasena(String auth0Id) {
        User user = userRepository.findByAuth0Id(auth0Id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        auth0Client.enviarResetPassword(user.getEmail());
    }
    @Override
    @Transactional
    public UserResponseDTO actualizarPerfil(ActualizarPerfilDTO dto, String auth0Id) {
        User user = userRepository.findByAuth0Id(auth0Id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        if (dto.getNombre() != null && !dto.getNombre().isBlank()) {
            user.setNombre(dto.getNombre());
        }
        if (dto.getApellido() != null && !dto.getApellido().isBlank()) {
            user.setApellido(dto.getApellido());
        }
        if (dto.getTelefono() != null && !dto.getTelefono().isBlank()) {
            user.setTelefono(dto.getTelefono());
        }

        if (dto.getDepartamento() != null && !dto.getDepartamento().isBlank()) {
            user.setDepartamento(dto.getDepartamento());
        }

        if (dto.getMunicipio() != null && !dto.getMunicipio().isBlank()) {
            user.setMunicipio(dto.getMunicipio());
        }

        User saved = userRepository.save(user);
        return userMapper.toUserResponseDTO(saved);
    }

    @Override
    @Transactional
    public UserResponseDTO actualizarAsesorInterno(ActualizarAsesorPerfilDTO dto) {

        User user = userRepository.findById(dto.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        if (dto.getNombre() != null) {
            user.setNombre(dto.getNombre());
        }

        if (dto.getApellido() != null) {
            user.setApellido(dto.getApellido());
        }

        if (dto.getTelefono() != null) {
            user.setTelefono(dto.getTelefono());
        }

        if (dto.getDepartamento() != null) {
            user.setDepartamento(dto.getDepartamento());
        }

        if (dto.getMunicipio() != null) {
            user.setMunicipio(dto.getMunicipio());
        }

        User saved = userRepository.save(user);

        return userMapper.toUserResponseDTO(saved);
    }

}
