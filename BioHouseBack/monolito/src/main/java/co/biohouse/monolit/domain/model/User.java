package co.biohouse.monolit.domain.model;

 // Usuario que estara relacionado con los modelados3D, para poder asignarles un propietario.
public class User {
    private Long id;
    private String username;
    private String email;

    public User() {
        this.id = 0L;
        this.username = "";
        this.email = "";
    }

    public User(Long id, String username, String email) {
        this.id = id;
        this.username = username;
        this.email = email;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }
}
