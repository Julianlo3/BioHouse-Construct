package co.biohouse.monolit.domain.service;

import org.springframework.stereotype.Service;

import co.biohouse.monolit.aplication.ports.In.ModelReportPort;
import co.biohouse.monolit.domain.model.Report;

@Service
public class ReportService implements ModelReportPort{

    @Override
    public Report generateReport(Report report) {
        System.out.println("entrando");
        return null;
    }



}
