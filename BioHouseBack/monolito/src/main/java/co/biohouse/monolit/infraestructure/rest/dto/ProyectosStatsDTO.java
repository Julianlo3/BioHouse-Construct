package co.biohouse.monolit.infraestructure.rest.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProyectosStatsDTO {
    private long totalProyectos;
    private String regionTop;
    private double promedioArea;
    private double promedioPrecio;
}
