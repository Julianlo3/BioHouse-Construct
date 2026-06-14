package co.edu.unicauca.microasesores.capaAccesoADatos.repositories;

import co.edu.unicauca.microasesores.capaAccesoADatos.models.Asesor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AsesorRepository extends JpaRepository<Asesor, Long> {

    Optional<Asesor> findById(Long id);

    boolean existsByEmail(String email);

    Optional<Asesor> findByEmail(String email);

}