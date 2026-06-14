package co.edu.unicauca.microasesores.capaControladores;

import co.edu.unicauca.microasesores.fachadaServices.services.AsignacionService;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.AsignacionResponseDTO;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.AsignarProyectoRequestDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/asesores/asignaciones")
@RequiredArgsConstructor
public class AsignacionRestController {

    private final AsignacionService asignacionService;

    @PostMapping
    public ResponseEntity<AsignacionResponseDTO> asignarProyecto(
            @RequestBody AsignarProyectoRequestDTO request
    ) {
        AsignacionResponseDTO response = asignacionService.asignarProyecto(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<AsignacionResponseDTO>> listarAsignacionesActivas() {
        return ResponseEntity.ok(asignacionService.listarAsignacionesActivas());
    }

    @GetMapping("/proyecto/{proyectoId}")
    public ResponseEntity<AsignacionResponseDTO> obtenerAsignacionPorProyecto(
            @PathVariable Long proyectoId
    ) {
        return ResponseEntity.ok(asignacionService.obtenerAsignacionActivaPorProyecto(proyectoId));
    }

    @DeleteMapping("/proyecto/{proyectoId}")
    public ResponseEntity<Void> desasignarProyecto(@PathVariable Long proyectoId) {
        asignacionService.desasignarProyecto(proyectoId);
        return ResponseEntity.noContent().build();
    }
}
