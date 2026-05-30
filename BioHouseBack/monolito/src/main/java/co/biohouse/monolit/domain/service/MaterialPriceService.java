package co.biohouse.monolit.domain.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import co.biohouse.monolit.aplication.ports.In.MaterialServicePort;
import co.biohouse.monolit.aplication.ports.Out.MaterialRepositoryPort;
import co.biohouse.monolit.domain.model.MaterialPrice;
import co.biohouse.monolit.infraestructure.persistence.entity.MaterialPriceEntity;
import co.biohouse.monolit.infraestructure.persistence.mapper.MaterialPriceEntityMapper;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MaterialPriceService implements MaterialServicePort {

    private final MaterialRepositoryPort repositoryPort;
    private final MaterialPriceEntityMapper entityMapper;

    // Crear MaterialPrice asignando la fecha de creación y actualización al mismo valor
    @Override
    public MaterialPrice createPrice(MaterialPrice materialPrice) {
        MaterialPriceEntity entity = entityMapper.toEntity(materialPrice);
        // En creación, usamos la fecha de actualización para AMBAS fechas
        LocalDateTime now = materialPrice.getUpdatedAt();
        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);
        return entityMapper.toDomain(repositoryPort.savePrice(entity));
    }

    // Actualizar MaterialPrice solo actualizando la fecha de actualización
    @Override
    public MaterialPrice updatePrice(MaterialPrice materialPrice) {
        MaterialPriceEntity entity = entityMapper.toEntity(materialPrice);
        // En actualización, solo actualizamos la fecha de actualización
        entity.setUpdatedAt(LocalDateTime.now());
        return entityMapper.toDomain(repositoryPort.updatePrice(entity));
    }

    // Obtener todos los precios de materiales y mapearlos a la capa de dominio
    @Override
    public List<MaterialPrice> getAllPrices() {
        return repositoryPort.getAllPrices().stream()
                .map(entityMapper::toDomain)
                .collect(Collectors.toList());
    }
    // Buscar por tipo de material
    @Override
    public MaterialPrice getPriceByType(String typeMaterial) {
        return entityMapper.toDomain(repositoryPort.getPriceByType(typeMaterial).get());
    }
    // Eliminar un MaterialPrice
    @Override
    public void deletePrice(java.util.UUID uuid) {
        repositoryPort.deletePrice(uuid);
    }
}
