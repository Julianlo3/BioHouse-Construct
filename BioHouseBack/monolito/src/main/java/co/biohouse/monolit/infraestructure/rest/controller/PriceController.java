package co.biohouse.monolit.infraestructure.rest.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import co.biohouse.monolit.aplication.ports.In.ModelPricePort;
import co.biohouse.monolit.infraestructure.rest.dto.PriceRequest;
import co.biohouse.monolit.infraestructure.rest.dto.PriceResponse;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("api/v1/models/price")
@RequiredArgsConstructor
public class PriceController {

    private final ModelPricePort modelPricePort;

    @PostMapping
    public ResponseEntity<PriceResponse> generatePrice(@RequestBody PriceRequest request){
        return new ResponseEntity<>(modelPricePort.generatePrice(request), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<java.util.List<PriceResponse>> getAllPrices() {
        return new ResponseEntity<>(modelPricePort.getAllPrices(), HttpStatus.OK);
    }

    // ─── Endpoint para actualizar cotización completa ─────────────────────
    @PutMapping("/{id}")
    public ResponseEntity<PriceResponse> updatePrice(
            @PathVariable int id,
            @RequestBody PriceRequest request) {
        return new ResponseEntity<>(modelPricePort.updatePrice(id, request), HttpStatus.OK);
    }

    @PutMapping("/{id}/estado")
    public ResponseEntity<PriceResponse> updatePriceStatus(
            @PathVariable int id, 
            @RequestBody java.util.Map<String, String> body) {
        String estado = body.get("estado");
        return new ResponseEntity<>(modelPricePort.updatePriceStatus(id, estado), HttpStatus.OK);
    }
}
