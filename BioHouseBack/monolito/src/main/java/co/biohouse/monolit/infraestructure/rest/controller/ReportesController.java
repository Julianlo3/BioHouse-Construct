package co.biohouse.monolit.infraestructure.rest.controller;

import co.biohouse.monolit.aplication.ports.Out.Model3DRepositoryPort;
import co.biohouse.monolit.infraestructure.rest.dto.ProyectosStatsDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/reportes")
@RequiredArgsConstructor
public class ReportesController {

    private final Model3DRepositoryPort model3DRepositoryPort;

    @GetMapping("/proyectos-stats")
    public ResponseEntity<ProyectosStatsDTO> getProyectosStats() {
        long totalProyectos = model3DRepositoryPort.countTotalProyectos();
        String regionTop = model3DRepositoryPort.getRegionConMasProyectos();

        ProyectosStatsDTO dto = ProyectosStatsDTO.builder()
                .totalProyectos(totalProyectos)
                .regionTop(regionTop)
                .promedioArea(model3DRepositoryPort.getPromedioArea())
                .promedioPrecio(model3DRepositoryPort.getPromedioPrecio())
                .build();

        return ResponseEntity.ok(dto);
    }
}
