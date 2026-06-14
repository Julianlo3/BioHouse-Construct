package co.edu.unicauca.microasesores.capaAccesoADatos.repositories;

import co.edu.unicauca.microasesores.capaAccesoADatos.models.Asignacion;
import co.edu.unicauca.microasesores.capaAccesoADatos.models.EstadoAsignacion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AsignacionRepository extends JpaRepository<Asignacion, Long> {

    List<Asignacion> findByAsesorId(Long asesorId);

    List<Asignacion> findByProyectoId(Long proyectoId);

    List<Asignacion> findByClienteId(Long clienteId);

    boolean existsByAsesorIdAndProyectoId(Long asesorId, Long proyectoId);

    List<Asignacion> findByEstado(EstadoAsignacion estado);

    Optional<Asignacion> findByProyectoIdAndEstado(Long proyectoId, EstadoAsignacion estado);
}