package co.biohouse.monolit.aplication.ports.Out;

import co.biohouse.monolit.domain.model.Price;

public interface PriceModelPort {
    Price savePrice(Price price);
}
