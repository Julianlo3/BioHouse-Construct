package co.biohouse.monolit.infraestructure.persistence.mapper;

import co.biohouse.monolit.domain.model.Price;
import co.biohouse.monolit.infraestructure.persistence.entity.PriceEntity;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

import java.util.Arrays;

@Mapper(componentModel = "spring")
public abstract class PriceEntityMapper {

    @Mapping(target = "numFloors", source = "areas", qualifiedByName = "mapNumFloors")
    @Mapping(target = "areaTotal", source = "areas", qualifiedByName = "mapAreaTotal")
    @Mapping(target = "price", source = "price")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    public abstract PriceEntity toEntity(Price domain);

    @Mapping(target = "areas", source = "entity", qualifiedByName = "mapAreas")
    public abstract Price toDomain(PriceEntity entity);

    @Named("mapNumFloors")
    protected int mapNumFloors(float[] areas) {
        return areas != null ? areas.length : 0;
    }

    @Named("mapAreaTotal")
    protected float mapAreaTotal(float[] areas) {
        if (areas == null) return 0.0f;
        float total = 0.0f;
        for (float a : areas) {
            total += a;
        }
        return total;
    }

    @Named("mapAreas")
    protected float[] mapAreas(PriceEntity entity) {
        int num = entity.getNumFloors();
        if (num <= 0) return new float[0];
        float[] areas = new float[num];
        float avgArea = entity.getAreaTotal() / num;
        Arrays.fill(areas, avgArea);
        return areas;
    }
}
