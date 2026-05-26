package co.edu.unicauca.microasesores.fachadaServices.services;

import co.edu.unicauca.microasesores.fachadaServices.services.dtos.ProyectoAsignadoDTO;

public interface ProyectoService {

    ProyectoAsignadoDTO actualizarEstado(Long proyectoId, String status);
}
