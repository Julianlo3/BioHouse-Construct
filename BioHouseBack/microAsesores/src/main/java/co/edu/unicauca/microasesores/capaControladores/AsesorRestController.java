package co.edu.unicauca.microasesores.capaControladores;

import co.edu.unicauca.microasesores.fachadaServices.services.AsesorService;
import co.edu.unicauca.microasesores.fachadaServices.services.AsignacionService;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.ActualizarAsesorDTO;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.AsignacionResponseDTO;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.AsesorResponseDTO;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.RegistroAsesorDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/asesores")
@RequiredArgsConstructor
public class AsesorRestController {

    private final AsesorService asesorService;
    private final AsignacionService asignacionService;

    // ---------------------------
    // SINCRONIZAR ASESOR
    // ---------------------------
    @PostMapping("/sync")
    public ResponseEntity<Void> crearAsesor(
            @RequestBody RegistroAsesorDTO dto
    ) {

        asesorService.crearAsesor(dto);

        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    // ---------------------------
    // LISTAR ASESORES
    // ---------------------------
    @GetMapping("/listarAsesores")
    public ResponseEntity<List<AsesorResponseDTO>> listarAsesores() {

        List<AsesorResponseDTO> asesores =
                asesorService.listarAsesores();

        return ResponseEntity.ok(asesores);
    }

    // ---------------------------
    // CAMBIAR ESTADO DEL ASESOR
    // ---------------------------
    @PutMapping("/{id}/estado")
    public ResponseEntity<Void> cambiarEstado(
            @PathVariable Long id,
            @RequestParam Boolean estado
    ) {

        asesorService.cambiarDisponibilidad(id, estado);

        return ResponseEntity.noContent().build();
    }


    // ---------------------------
    // PROYECTOS ASIGNADOS AL ASESOR
    // ---------------------------
    @GetMapping("/{asesorId}/proyectos")
    public ResponseEntity<List<AsignacionResponseDTO>> listarProyectosAsignados(
            @PathVariable Long asesorId
    ) {
        return ResponseEntity.ok(asignacionService.listarProyectosPorAsesor(asesorId));
    }

    // ---------------------------
    //  OBTENER ASESOR POR ID
    // ---------------------------
    @GetMapping("/{id}")
    public ResponseEntity<AsesorResponseDTO> getUserById(@PathVariable Long id) {

        AsesorResponseDTO response = asesorService.getAsesorById(id);

        return ResponseEntity.ok(response);
    }

    // ---------------------------
    // BUSCAR POR EMAIL
    // ---------------------------
    @GetMapping("/buscar")
    public ResponseEntity<AsesorResponseDTO> getUserByEmail(
            @RequestParam String email) {

        AsesorResponseDTO response = asesorService.findByEmail(email);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AsesorResponseDTO> actualizarAsesor(
            @PathVariable Long id,
            @RequestBody ActualizarAsesorDTO dto
    ) {

        AsesorResponseDTO response =
                asesorService.actualizarAsesor(id, dto);

        return ResponseEntity.ok(response);
    }
}