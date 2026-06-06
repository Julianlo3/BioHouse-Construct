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
        // Si el DTO ya tiene UUID (actualización), lo usamos
        // Si no tiene (creación), generamos uno nuevo
        UUID uuidToUse = dto.getUuid() != null ? dto.getUuid() : UUID.randomUUID();
        
        return new MaterialPrice(
            uuidToUse,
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
