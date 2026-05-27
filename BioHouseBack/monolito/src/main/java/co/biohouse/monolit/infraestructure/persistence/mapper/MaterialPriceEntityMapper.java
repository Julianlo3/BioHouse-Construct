package co.biohouse.monolit.infraestructure.persistence.mapper;

import co.biohouse.monolit.domain.model.MaterialPrice;
import co.biohouse.monolit.infraestructure.persistence.entity.MaterialPriceEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ObjectFactory;

// Mapear entre clases de dominio y las entidades, ignorando id y conservando uuid publico para las actualizacion

@Mapper(componentModel = "spring")
public abstract class MaterialPriceEntityMapper {
    //Mapear el uuid de la entidad al campo uuid del dominio, y las fechas se manejan en la capa de servicio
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
    
    // Mapeamos el dominio a la entidad, ignorando el id y las fechas, ya que se manejan en la capa de servicio
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    public abstract MaterialPriceEntity toEntity(MaterialPrice domain);
}