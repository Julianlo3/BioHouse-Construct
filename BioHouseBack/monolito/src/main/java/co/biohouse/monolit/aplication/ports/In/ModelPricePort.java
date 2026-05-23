package co.biohouse.monolit.aplication.ports.In;

import co.biohouse.monolit.infraestructure.rest.dto.PriceRequest;
import co.biohouse.monolit.infraestructure.rest.dto.PriceResponse;

public interface ModelPricePort {
    PriceResponse generatePrice(PriceRequest request);
}
