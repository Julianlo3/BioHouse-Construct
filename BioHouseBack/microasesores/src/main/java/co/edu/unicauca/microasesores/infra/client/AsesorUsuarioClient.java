package co.edu.unicauca.microasesores.infra.client;

import co.edu.unicauca.microasesores.fachadaServices.services.dtos.ActualizarAsesorDTO;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

@Component
public class AsesorUsuarioClient {

    private final WebClient webClient;

    public AsesorUsuarioClient(WebClient.Builder builder) {

        this.webClient = builder
                .baseUrl("http://microusuarios:5000")
                .build();
    }

    public void actualizarAsesor(ActualizarAsesorDTO dto) {

        JwtAuthenticationToken auth =
                (JwtAuthenticationToken) SecurityContextHolder.getContext().getAuthentication();

        String token = auth.getToken().getTokenValue();

        webClient.put()
                .uri("/api/v1/usuarios/internal/asesor")
                .header("Authorization", "Bearer " + token)
                .bodyValue(dto)
                .retrieve()
                .bodyToMono(Void.class)
                .block();
    }
}