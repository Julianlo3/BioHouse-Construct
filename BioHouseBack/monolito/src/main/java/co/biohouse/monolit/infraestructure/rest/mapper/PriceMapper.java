package co.biohouse.monolit.infraestructure.rest.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import co.biohouse.monolit.domain.model.Price;
import co.biohouse.monolit.infraestructure.rest.dto.PriceResponse;

@Mapper(componentModel = "spring")
public interface PriceMapper {

    @Mapping(target = "idPrice", source = "id")
    @Mapping(target = "priceTotal", source = "price")
    PriceResponse toResponse(Price price);
}
