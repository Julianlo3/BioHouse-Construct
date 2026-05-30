package co.biohouse.monolit.infraestructure.config;

import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@Configuration
@EntityScan(basePackages = "co.biohouse.monolit.infraestructure.persistence.entity")
@EnableJpaRepositories(basePackages = "co.biohouse.monolit.infraestructure.persistence.repositorys")
public class JpaConfig {
}