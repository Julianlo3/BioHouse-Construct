package co.edu.unicauca.microasesores.capaAccesoADatos.repositories;

import co.edu.unicauca.microasesores.capaAccesoADatos.models.Proyecto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProyectoRepository extends JpaRepository<Proyecto, Long> {

    List<Proyecto> findByClientId(Long clientId);

    boolean existsByProjectId(Long projectId);

    boolean existsByProjectIdAndClientId(Long projectId, Long clientId);
}
