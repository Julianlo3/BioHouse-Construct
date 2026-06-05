package co.biohouse.monolit.aplication.ports.In;

import co.biohouse.monolit.infraestructure.rest.dto.PriceRequest;
import co.biohouse.monolit.infraestructure.rest.dto.PriceResponse;

import java.util.List;

public interface ModelPricePort {
    PriceResponse generatePrice(PriceRequest request);
    List<PriceResponse> getAllPrices();
    PriceResponse updatePrice(int id, PriceRequest request);
    PriceResponse updatePriceStatus(int id, String status);
}
