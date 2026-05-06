package co.edu.unicauca.microusuarios.fachadaServices.services;

import co.edu.unicauca.microusuarios.fachadaServices.services.dtos.*;

import java.util.List;

public interface UserService {
    public UserResponseDTO sincronizarUsuario(RegistroUsuarioAuth0DTO dto, String auth0Id, List<String> rolesAuth0);
    public AsesorResponseDTO registrarAsesor(RegistroAsesorDTO dto);
    public UserResponseDTO getUserById(Long id);
    public void desactivarUsuario(Long id);
    public List<UserResponseDTO> listarAsesor();
    public List<UserResponseDTO> listarClientes();
    public UserResponseDTO findByEmail(String email);
    public UserResponseDTO completarPerfil(CompletarPerfilDTO dto, String auth0Id);
    public UserResponseDTO cambiarEstado(Long id, Boolean estado);
    public void enviarCambioContrasena(String email);
    UserResponseDTO actualizarPerfil(ActualizarPerfilDTO dto, String auth0Id);
}
