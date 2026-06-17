package co.edu.unicauca.microusuarios.infra.clients;

import co.edu.unicauca.microusuarios.fachadaServices.services.dtos.RegistroAsesorDTO;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

@Component
public class AsesorClient {

    private final WebClient webClient;

    public AsesorClient(WebClient.Builder builder) {

        this.webClient = builder
                .baseUrl("http://microasesores:5001")
                .build();
    }

    public void crearAsesor(RegistroAsesorDTO dto) {

        webClient.post()
                .uri("/api/v1/asesores/sync")
                .bodyValue(dto)
                .retrieve()
                .bodyToMono(Void.class)
                .block();
    }
}