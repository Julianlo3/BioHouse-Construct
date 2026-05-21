package co.biohouse.monolit.infraestructure.rest.controller;

import org.springframework.boot.autoconfigure.graphql.GraphQlProperties.Http;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import co.biohouse.monolit.aplication.ports.In.ModelReportPort;
import co.biohouse.monolit.domain.model.Report;
import co.biohouse.monolit.domain.service.ReportService;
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
    private final ReportService reportService;

    @PostMapping
    public ResponseEntity<Report> generateReport( @RequestBody Report request){
        
            return new ResponseEntity<>(reportService.generateReport(request),HttpStatus.CREATED);
        }
    
}
