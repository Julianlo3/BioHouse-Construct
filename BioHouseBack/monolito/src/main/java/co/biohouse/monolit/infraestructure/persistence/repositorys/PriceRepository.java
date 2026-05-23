package co.biohouse.monolit.infraestructure.persistence.repositorys;

import co.biohouse.monolit.aplication.ports.Out.PriceModelPort;
import co.biohouse.monolit.domain.model.Price;
import co.biohouse.monolit.infraestructure.persistence.entity.PriceEntity;
import co.biohouse.monolit.infraestructure.persistence.mapper.PriceEntityMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

@Repository
@RequiredArgsConstructor
public class PriceRepository implements PriceModelPort {

    private final PriceJpaRepository priceJpaRepository;
    private final PriceEntityMapper priceEntityMapper;

    @Override
    public Price savePrice(Price price) {
        PriceEntity entity = priceEntityMapper.toEntity(price);
        if (entity.getCreatedAt() == null) {
            entity.setCreatedAt(LocalDateTime.now());
        }
        entity.setUpdatedAt(LocalDateTime.now());
        PriceEntity savedEntity = priceJpaRepository.save(entity);
        return priceEntityMapper.toDomain(savedEntity);
    }
}
