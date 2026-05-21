package co.biohouse.monolit.infraestructure.rest.mapper;

import org.mapstruct.Mapper;
import co.biohouse.monolit.domain.model.Report;
import co.biohouse.monolit.infraestructure.rest.dto.ReportRequest;

@Mapper(componentModel = "spring")
public interface ReportMapper {
    Report toDomain(ReportRequest dto);
    ReportRequest toDto(Report domain);
} 
