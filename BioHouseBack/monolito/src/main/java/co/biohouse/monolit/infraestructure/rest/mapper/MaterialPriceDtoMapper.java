package co.biohouse.monolit.infraestructure.rest.mapper;

import java.time.LocalDateTime;
import java.util.UUID;

import co.biohouse.monolit.domain.model.MaterialPrice;
import co.biohouse.monolit.infraestructure.rest.dto.MaterialPriceDTO;
import co.biohouse.monolit.infraestructure.rest.dto.MaterialPriceDTOResponse;
import org.mapstruct.Mapper;
import org.mapstruct.ObjectFactory;

@Mapper(componentModel = "spring")
public abstract class MaterialPriceDtoMapper {
    
    @ObjectFactory
    protected MaterialPrice createMaterialPrice(MaterialPriceDTO dto) {
        return new MaterialPrice(
            UUID.randomUUID(),
            dto.getTypeMaterial(),
            dto.getDescription(),
            dto.getPrice(),
            LocalDateTime.now(),
            LocalDateTime.now()
        );
    }
    
    public abstract MaterialPrice toDomain(MaterialPriceDTO dto);
    public abstract MaterialPriceDTO toDto(MaterialPrice domain);
    public abstract MaterialPriceDTOResponse toDtoResponse(MaterialPrice domain);
}
