package co.edu.unicauca.microusuarios.infra.clients;

import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import java.util.Map;

@Component
public class Auth0Client {

    private static final String AUTH0_DOMAIN   = "https://dev-vq65v0hxzkvb44f0.us.auth0.com";
    private static final String CLIENT_ID      = "iijzpeh7WOAYa4eHNc7QNSfgoGCn7Nvb";
    private static final String CONNECTION     = "Username-Password-Authentication";

    private final RestTemplate restTemplate;

    public Auth0Client(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public void enviarResetPassword(String email) {
        String url = AUTH0_DOMAIN + "/dbconnections/change_password";

        System.out.println("🔥 restTemplate: " + restTemplate); // null o no?
        System.out.println("🔥 email: " + email);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, String> body = Map.of(
                "client_id",  CLIENT_ID,
                "email",      email,
                "connection", CONNECTION
        );

        HttpEntity<Map<String, String>> request = new HttpEntity<>(body, headers);
        restTemplate.postForEntity(url, request, String.class);
    }
}