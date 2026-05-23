package co.biohouse.monolit.infraestructure.rest.dto;

import lombok.Data;

@Data
public class PriceRequest {
    private int idClient;
    private int idModel;
    private float[] areas;
}
