package co.biohouse.monolit.infraestructure.rest.controller;

import co.biohouse.monolit.aplication.ports.In.MaterialServicePort;
import co.biohouse.monolit.infraestructure.rest.dto.MaterialPriceDTO;
import co.biohouse.monolit.infraestructure.rest.dto.MaterialPriceDTOResponse;
import co.biohouse.monolit.infraestructure.rest.mapper.MaterialPriceDtoMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;


@RestController
@RequestMapping("/api/v1/materials")
@RequiredArgsConstructor
public class MaterialController {

    private final MaterialServicePort servicePort;
    private final MaterialPriceDtoMapper dtoMapper;

    @PostMapping
    public MaterialPriceDTOResponse create(@RequestBody MaterialPriceDTO dto) {
        return dtoMapper.toDtoResponse(servicePort.createPrice(dtoMapper.toDomain(dto)));
    }

    @GetMapping
    public List<MaterialPriceDTOResponse> getAll() {
        return servicePort.getAllPrices().stream()
                .map(dtoMapper::toDtoResponse)
                .collect(Collectors.toList());
    }

    @PutMapping("/{uuid}")
    public MaterialPriceDTOResponse update(@PathVariable UUID uuid, @RequestBody MaterialPriceDTO dto) {
        dto.setUuid(uuid); // Aseguramos que use el UUID de la URL
        return dtoMapper.toDtoResponse(servicePort.updatePrice(dtoMapper.toDomain(dto)));
    }

    @GetMapping("/{type}")
    public MaterialPriceDTOResponse getByType(@PathVariable String type) {
        return dtoMapper.toDtoResponse(servicePort.getPriceByType(type));
    }

    @DeleteMapping("/{uuid}")
    public void delete(@PathVariable UUID uuid) {
        servicePort.deletePrice(uuid);
    }
}