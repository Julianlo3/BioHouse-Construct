package co.edu.unicauca.microasesores.capaControladores;

import co.edu.unicauca.microasesores.fachadaServices.services.ProyectoService;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.ActualizarEstadoProyectoDTO;
import co.edu.unicauca.microasesores.fachadaServices.services.dtos.ProyectoAsignadoDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/asesores/proyectos")
@RequiredArgsConstructor
public class ProyectoRestController {

    private final ProyectoService proyectoService;

    @PutMapping("/{proyectoId}/estado")
    public ResponseEntity<ProyectoAsignadoDTO> actualizarEstado(
            @PathVariable Long proyectoId,
            @RequestBody ActualizarEstadoProyectoDTO request
    ) {
        ProyectoAsignadoDTO response = proyectoService.actualizarEstado(proyectoId, request.getStatus());
        return ResponseEntity.ok(response);
    }
}
