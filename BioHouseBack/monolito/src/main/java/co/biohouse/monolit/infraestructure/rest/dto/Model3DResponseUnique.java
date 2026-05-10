package co.biohouse.monolit.infraestructure.rest.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;



@Getter
@Setter
@AllArgsConstructor
public class Model3DResponseUnique {
    private Long id;
    private String title;
    private String description;
    private String city;
    private String department;

    public Model3DResponseUnique() {
        this.id = 0L;
        this.title = "";
        this.description = "";
        this.city = "";
        this.department = "";
    }
}
