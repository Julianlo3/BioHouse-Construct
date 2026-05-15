package co.biohouse.monolit.infraestructure.rest.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import co.biohouse.monolit.aplication.ports.In.ModelReportPort;
import co.biohouse.monolit.infraestructure.rest.dto.ReportRequest;
import co.biohouse.monolit.infraestructure.rest.dto.ReportResponse;
import co.biohouse.monolit.infraestructure.rest.mapper.ReportMapper;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("api/v1/models/report")
@RequiredArgsConstructor
public class ReportController {

    private final ModelReportPort modelReportPort;
    private final ReportMapper dtoReport;

    @PostMapping
    public ResponseEntity<ReportResponse> generateReport( @RequestBody ReportRequest request){
            System.out.println("Entrando en back");
            System.out.println("Datos obtenidos:" + request);
            return ResponseEntity.ok().build();
        }
    
}
