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
}
