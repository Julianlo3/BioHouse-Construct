package co.biohouse.monolit.aplication.ports.Out;

import co.biohouse.monolit.domain.model.Price;

import java.util.List;
import java.util.Optional;

public interface PriceModelPort {
    Price savePrice(Price price);
    List<Price> getAllPrices();
    Optional<Price> getPriceById(int id);
}
