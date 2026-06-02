package co.biohouse.monolit;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.PropertySource;

@SpringBootApplication
@PropertySource("classpath:application.yml") // Forzando lectura del archivo
public class MonolitApplication {

    public static void main(String[] args) {
        SpringApplication.run(MonolitApplication.class, args);
    } 
}