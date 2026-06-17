package co.biohouse.monolit.infraestructure.rest.dto;

import lombok.Data;
import com.fasterxml.jackson.annotation.JsonProperty;

@Data
public class PriceRequest {
    private int idClient;
    
    @JsonProperty("idPModel")
    private int idModel;
    
    private float[] areas;
}
