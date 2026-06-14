package co.edu.unicauca.microusuarios.capaControladores;

import co.edu.unicauca.microusuarios.capaAccesoADatos.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.List;
import co.edu.unicauca.microusuarios.capaAccesoADatos.modelos.User;

@RestController
@RequestMapping("/api/v1/usuarios/stats")
@RequiredArgsConstructor
public class UserStatsController {

    private final UserRepository userRepository;

    @GetMapping("/clientes-semana")
    public ResponseEntity<List<User>> getClientesSemana() {
        LocalDateTime haceUnaSemana = LocalDateTime.now().minusDays(7);
        List<User> todos = userRepository.findByRole(co.edu.unicauca.microusuarios.capaAccesoADatos.modelos.Role.CLIENTE);
        
        List<User> clientes = todos.stream()
                .filter(u -> u.getFechaRegistro() != null && !u.getFechaRegistro().isBefore(haceUnaSemana))
                .collect(java.util.stream.Collectors.toList());
                
        return ResponseEntity.ok(clientes);
    }
}
