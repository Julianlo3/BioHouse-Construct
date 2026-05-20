package co.biohouse.monolit.infraestructure.rest.dto;

import lombok.Data;

@Data
public class ReportRequest {
    private Long id;
    private int numFloors;
    private float areaTotal;
}
