package co.biohouse.monolit.infraestructure.rest.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class PriceResponse {

    private int idPrice;
    private int idClient;
    private int idModel;
    private float priceTotal;
    private float[] areas;
    private String estado;
    private java.time.LocalDateTime createdAt;

}
