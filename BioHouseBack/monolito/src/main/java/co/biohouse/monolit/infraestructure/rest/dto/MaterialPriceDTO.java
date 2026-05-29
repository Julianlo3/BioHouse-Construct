package co.biohouse.monolit.infraestructure.rest.dto;

import java.util.UUID;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Data
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class MaterialPriceDTO {
    private UUID uuid;
    private String typeMaterial;
    private String description;
    private Double price;
}
