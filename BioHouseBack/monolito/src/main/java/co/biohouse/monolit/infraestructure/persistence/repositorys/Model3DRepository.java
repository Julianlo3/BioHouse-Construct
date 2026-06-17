package co.biohouse.monolit.infraestructure.persistence.repositorys;


import java.util.List;

import jakarta.persistence.NoResultException;
import org.springframework.stereotype.Repository;

import co.biohouse.monolit.aplication.ports.Out.*;
import co.biohouse.monolit.infraestructure.persistence.entity.MaterialEntity;
import co.biohouse.monolit.infraestructure.persistence.entity.Model3DEntity;
import co.biohouse.monolit.infraestructure.persistence.entity.UserEntity;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.transaction.annotation.Transactional;

@Repository
public class Model3DRepository implements Model3DRepositoryPort {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    @Transactional
    public Model3DEntity saveModel(Model3DEntity model) {
        // Manejo de id
        if (model.getId() != null && model.getId() == 0L) {
            model.setId(null);
        }

        // Resolver owner: buscarlo en BD o crearlo si no existe
        if (model.getOwner() != null && model.getOwner().getId() != null) {
            UserEntity existingOwner = entityManager.find(UserEntity.class, model.getOwner().getId());
            if (existingOwner == null) {
                entityManager.persist(model.getOwner());
            } else {
                model.setOwner(existingOwner);
            }
        }

        // Asignar la relación de todos los hijos al modelo padre antes de persistir.
        if (model.getMaterials() != null) {
            for (MaterialEntity material : model.getMaterials()) {
                material.setModel(model);
            }
        }
        if (model.getWallSegments() != null) {
            for (var ws : model.getWallSegments()) {
                ws.setModel(model);
            }
        }
        if (model.getModifications() != null) {
            for (var mod : model.getModifications()) {
                mod.setModel(model);
            }
        }
        if (model.getFloors() != null) {
            for (var floor : model.getFloors()) {
                floor.setModel(model);
            }
        }

        // Persistir modelo
        if (model.getId() == null) {
            entityManager.persist(model);
        } else {
            model = entityManager.merge(model);
        }

        // Soncronizar base de datos
        entityManager.flush();

        return model;
    }

    @Override
    @Transactional(readOnly = true)
    public Model3DEntity getModelById(Long id) {
        try {
            return entityManager.createQuery(
                            "SELECT m FROM Model3DEntity m " +
                            "LEFT JOIN FETCH m.owner " +
                            "LEFT JOIN FETCH m.materials " +
                            "WHERE m.id = :id",
                            Model3DEntity.class)
                    .setParameter("id", id)
                    .getSingleResult();
        } catch (NoResultException e) {
            return null;
        }
    }

    @Override
    public List<Model3DEntity> listModelByUser(Long userId) {
        return entityManager.createQuery("SELECT m FROM Model3DEntity m WHERE m.owner.id = :userId", Model3DEntity.class)
                .setParameter("userId", userId)
                .getResultList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Model3DEntity> listAllModels() {
        return entityManager.createQuery(
                        "SELECT DISTINCT m FROM Model3DEntity m LEFT JOIN FETCH m.owner",
                        Model3DEntity.class)
                .getResultList();
    }

    @Override
    public boolean deleteModelById(Long id) {
        Model3DEntity model = entityManager.find(Model3DEntity.class, id);
        if (model != null) {
            entityManager.remove(model);
            return true;
        }
        return false;
    }

    // Actualizar un modelo reemplazando todos los materiales, segmentos, modificaciones y pisos asociados
    @Override
    public Model3DEntity updateModel(Long id, Model3DEntity model) {
        Model3DEntity existing = entityManager.find(Model3DEntity.class, id);
        if (existing != null) {
            // Actualizar campos del modelo
            existing.setTitle(model.getTitle());
            existing.setDescription(model.getDescription());
            existing.setCity(model.getCity());
            existing.setDepartment(model.getDepartment());
            
            // Reemplazar datos hijos si se enviaron
            if (model.getMaterials() != null && !model.getMaterials().isEmpty()) {
                deleteMaterialsByModelId(id);
                for (MaterialEntity material : model.getMaterials()) {
                    material.setModel(existing);
                }
                saveListMaterials(model.getMaterials());
            }

            if (model.getWallSegments() != null && !model.getWallSegments().isEmpty()) {
                deleteWallSegmentsByModelId(id);
                for (var ws : model.getWallSegments()) {
                    ws.setModel(existing);
                    entityManager.persist(ws);
                }
            }

            if (model.getModifications() != null && !model.getModifications().isEmpty()) {
                deleteModificationsByModelId(id);
                for (var mod : model.getModifications()) {
                    mod.setModel(existing);
                    entityManager.persist(mod);
                }
            }

            if (model.getFloors() != null && !model.getFloors().isEmpty()) {
                deleteFloorsByModelId(id);
                for (var floor : model.getFloors()) {
                    floor.setModel(existing);
                    entityManager.persist(floor);
                }
            }

            return entityManager.merge(existing);
        }
        return null;
    }

    @Override
    public List<MaterialEntity> getMaterialsModel(Long modelId) {
        Model3DEntity model = entityManager.find(Model3DEntity.class, modelId);
        if (model != null) {
            return model.getMaterials();
        }
        return null;
    }

    @Override
    public boolean saveListMaterials(List<MaterialEntity> materials) {
        try {
            for (MaterialEntity material : materials) {
                if(!material.getTypeMaterial().isBlank()){
                    entityManager.persist(material);
                }
            }
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    @Override
    public boolean deleteMaterialsByModelId(Long modelId) {
        try {
            entityManager.createQuery("DELETE FROM MaterialEntity m WHERE m.model.id = :modelId")
                    .setParameter("modelId", modelId)
                    .executeUpdate();
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    @Override
    public boolean deleteWallSegmentsByModelId(Long modelId) {
        try {
            entityManager.createQuery("DELETE FROM WallSegmentEntity w WHERE w.model.id = :modelId")
                    .setParameter("modelId", modelId)
                    .executeUpdate();
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    @Override
    public boolean deleteModificationsByModelId(Long modelId) {
        try {
            entityManager.createQuery("DELETE FROM BlockModificationEntity b WHERE b.model.id = :modelId")
                    .setParameter("modelId", modelId)
                    .executeUpdate();
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    @Override
    public boolean deleteFloorsByModelId(Long modelId) {
        try {
            entityManager.createQuery("DELETE FROM FloorMetadataEntity f WHERE f.model.id = :modelId")
                    .setParameter("modelId", modelId)
                    .executeUpdate();
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    @Override
    @Transactional
    public boolean updateModelState(Long id, String state) {
        try {
            Model3DEntity model = entityManager.find(Model3DEntity.class, id);
            if (model != null) {
                model.setState(state);
                entityManager.merge(model);
                return true;
            }
            return false;
        } catch (Exception e) {
            return false;
        }
    }

    @Override
    public long countTotalProyectos() {
        try {
            return entityManager.createQuery("SELECT COUNT(m) FROM Model3DEntity m", Long.class)
                    .getSingleResult();
        } catch (Exception e) {
            return 0L;
        }
    }

    @Override
    public String getRegionConMasProyectos() {
        try {
            List<Object[]> results = entityManager.createQuery(
                    "SELECT m.department, COUNT(m.id) as total FROM Model3DEntity m WHERE m.department IS NOT NULL AND m.department != '' GROUP BY m.department ORDER BY total DESC", Object[].class)
                    .setMaxResults(1)
                    .getResultList();
            if (results != null && !results.isEmpty()) {
                return (String) results.get(0)[0];
            }
            return "Sin datos";
        } catch (Exception e) {
            return "Sin datos";
        }
    }

    @Override
    public Double getPromedioArea() {
        try {
            Double avg = entityManager.createQuery("SELECT AVG(p.areaTotal) FROM PriceEntity p", Double.class)
                    .getSingleResult();
            return avg != null ? avg : 0.0;
        } catch (Exception e) {
            return 0.0;
        }
    }

    @Override
    public Double getPromedioPrecio() {
        try {
            Double avg = entityManager.createQuery("SELECT AVG(p.price) FROM PriceEntity p", Double.class)
                    .getSingleResult();
            return avg != null ? avg : 0.0;
        } catch (Exception e) {
            return 0.0;
        }
    }
}
