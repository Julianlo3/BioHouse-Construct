package co.biohouse.monolit.aplication.ports.In;

import co.biohouse.monolit.infraestructure.rest.dto.ReportRequest;
import co.biohouse.monolit.infraestructure.rest.dto.ReportResponse;

public interface ModelReportPort {

 ReportResponse generateReport(ReportRequest report);

}
