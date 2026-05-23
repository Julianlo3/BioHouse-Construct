package co.biohouse.monolit.infraestructure.rest.dto;

import lombok.Data;

@Data
public class ReportRequest {
    private int idClient;
    private int idModel;
    private int[] areas;
}
