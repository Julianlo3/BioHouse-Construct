package co.edu.unicauca.microasesores.fachadaServices.services;

import co.edu.unicauca.microasesores.fachadaServices.services.dtos.*;

import java.util.List;

public interface AsesorService {
    void crearAsesor(RegistroAsesorDTO dto);
    List<AsesorResponseDTO> listarAsesores();
    void cambiarDisponibilidad(Long id, Boolean disponible);
    AsesorResponseDTO getAsesorById(Long id);
    public AsesorResponseDTO findByEmail(String email);
    AsesorResponseDTO actualizarAsesor(Long id, ActualizarAsesorDTO dto);

}
