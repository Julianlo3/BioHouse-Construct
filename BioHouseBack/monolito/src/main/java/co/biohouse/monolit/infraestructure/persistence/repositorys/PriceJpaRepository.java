package co.biohouse.monolit.infraestructure.persistence.repositorys;

import co.biohouse.monolit.infraestructure.persistence.entity.PriceEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PriceJpaRepository extends JpaRepository<PriceEntity, Integer> {
}
