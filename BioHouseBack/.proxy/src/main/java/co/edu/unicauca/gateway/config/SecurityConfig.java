package co.edu.unicauca.gateway.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.oauth2.jwt.ReactiveJwtDecoder;
import org.springframework.security.oauth2.jwt.ReactiveJwtDecoders;
import org.springframework.security.oauth2.server.resource.authentication.ReactiveJwtAuthenticationConverterAdapter;
import org.springframework.security.web.server.SecurityWebFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsConfigurationSource;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;
import org.springframework.beans.factory.annotation.Value;

import java.util.List;

@Configuration
@EnableWebFluxSecurity
public class SecurityConfig {

    private final JwtPermissionsConverter jwtPermissionsConverter;

    public SecurityConfig(JwtPermissionsConverter jwtPermissionsConverter) {
        this.jwtPermissionsConverter = jwtPermissionsConverter;
    }


    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
    private String issuer;

    @Bean
    public ReactiveJwtDecoder jwtDecoder() {
        return ReactiveJwtDecoders.fromIssuerLocation(issuer);
    }

    @Bean
    public SecurityWebFilterChain securityWebFilterChain(ServerHttpSecurity http) {
        ReactiveJwtAuthenticationConverterAdapter reactiveAdapter =
                new ReactiveJwtAuthenticationConverterAdapter(jwtPermissionsConverter);

        http
                .csrf(ServerHttpSecurity.CsrfSpec::disable)
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .authorizeExchange(exchanges -> exchanges

                        // rutas públicas
                        .pathMatchers(HttpMethod.OPTIONS).permitAll()
                        .pathMatchers("/api/v1/usuarios/registro",
                                "/api/v1/usuarios/registro-google",
                                "/api/v1/usuarios/login").permitAll()

                        // ONLY ADMIN
                        .pathMatchers("/api/v1/usuarios/registro-asesor").hasRole("ADMIN")

                        // Lectura de modelos (owner del proyecto) también para asesores
                        .pathMatchers(HttpMethod.GET, "/api/v1/models/**").hasAnyRole("CLIENTE", "ADMIN", "ASESOR")
                        // Escritura de modelos - cliente, admin y asesor (para cambiar estado de cotización)
                        .pathMatchers("/api/v1/models/**").hasAnyRole("CLIENTE", "ADMIN", "ASESOR")
                        .pathMatchers("/api/v1/proyectos/**").hasAnyRole("CLIENTE", "ADMIN")
                        .pathMatchers("/api/v1/cotizaciones/**").hasAnyRole("CLIENTE", "ADMIN", "ASESOR")
                        .pathMatchers("/api/v1/asesores/**").hasAnyRole("ADMIN", "ASESOR")

                        .anyExchange().authenticated()
                )
                .oauth2ResourceServer(oauth2 -> oauth2
                        .jwt(jwt -> jwt.jwtAuthenticationConverter(reactiveAdapter))
                )
                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint((exchange, ex) -> {
                            exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
                            return exchange.getResponse().setComplete();
                        })
                );

        return http.build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(List.of("http://localhost:4200","https://constructmodel3d.biohouseconstructora.com"));

        configuration.setAllowedMethods(List.of("*"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setExposedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}
