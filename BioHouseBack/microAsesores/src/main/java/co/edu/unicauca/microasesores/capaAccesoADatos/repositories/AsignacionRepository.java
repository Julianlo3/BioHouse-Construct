package co.edu.unicauca.microasesores.capaAccesoADatos.repositories;

import co.edu.unicauca.microasesores.capaAccesoADatos.models.Asesor;
import co.edu.unicauca.microasesores.capaAccesoADatos.models.Asignacion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AsignacionRepository extends JpaRepository<Asignacion, Long> {

    List<Asignacion> findByAsesorId(Long asesorId);

    List<Asignacion> findByProyectoId(Long proyectoId);

    List<Asignacion> findByClienteId(Long clienteId);

    boolean existsByAsesorIdAndProyectoId(Long asesorId, Long proyectoId);

    List<Asignacion> findByEstado(String estado);
}