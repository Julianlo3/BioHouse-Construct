package co.biohouse.monolit.domain.service;

import org.springframework.stereotype.Service;

import co.biohouse.monolit.aplication.ports.In.ModelReportPort;
import co.biohouse.monolit.domain.model.Report;
import co.biohouse.monolit.infraestructure.rest.dto.ReportRequest;
import co.biohouse.monolit.infraestructure.rest.dto.ReportResponse;
import lombok.AllArgsConstructor;

@Service
@AllArgsConstructor
public class ReportService implements ModelReportPort{


    private final MaterialPriceService materialPriceService;

    @Override
    public ReportResponse generateReport(ReportRequest report) {
        double precioArea = materialPriceService.getPriceByType("area").getPrice();
        System.out.println("Generando precio area $" + precioArea);
        double precioTotal = precioArea*report.getAreaTotal();
        Report reporteGnerado = new Report(report.getNumFloors(),report.getAreaTotal(),((float)(precioTotal)));
        System.out.println("Area total:"+ reporteGnerado.getAreaTotal());
        System.err.println("Precio total:"+ reporteGnerado.getPrice());
        return reporteGnerado;
    }



}
