package co.biohouse.monolit.infraestructure.persistence.mapper;

import co.biohouse.monolit.domain.model.MaterialPrice;
import co.biohouse.monolit.infraestructure.persistence.entity.MaterialPriceEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ObjectFactory;

// Mapear entre clases de dominio y las entidades, ignorando id y conservando uuid publico para las actualizacion

@Mapper(componentModel = "spring")
public abstract class MaterialPriceEntityMapper {
    
    @ObjectFactory
    protected MaterialPrice createMaterialPrice(MaterialPriceEntity entity) {
        return new MaterialPrice(
            entity.getUuid(),
            entity.getTypeMaterial(),
            entity.getDescription(),
            entity.getPrice(),
            entity.getCreatedAt(),
            entity.getUpdatedAt()
        );
    }
    
    public abstract MaterialPrice toDomain(MaterialPriceEntity entity);
    
    // Indicamos que el campo 'id' no debe ser mapeado y que las fechas se manejan en la capa de servicio
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    public abstract MaterialPriceEntity toEntity(MaterialPrice domain);
}