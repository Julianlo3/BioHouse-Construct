package co.biohouse.monolit.domain.service;

import java.time.LocalDateTime;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import co.biohouse.monolit.aplication.ports.In.ModelPricePort;
import co.biohouse.monolit.aplication.ports.Out.PriceModelPort;
import co.biohouse.monolit.domain.model.Price;
import co.biohouse.monolit.infraestructure.rest.dto.PriceRequest;
import co.biohouse.monolit.infraestructure.rest.dto.PriceResponse;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PriceService implements ModelPricePort {

    private final MaterialPriceService materialPriceService;
    private final PriceModelPort priceModelPort;

    @Override
    @Transactional
    public PriceResponse generatePrice(PriceRequest request) {
        // Calculate price per area
        double precioArea = materialPriceService.getPriceByType("area").getPrice();
        System.out.println("Generando precio area $" + precioArea);
        
        float totalArea = 0.0f;
        if (request.getAreas() != null) {
            for (float a : request.getAreas()) {
                totalArea += a;
            }
        }
        
        float priceTotal = (float) (precioArea * totalArea);
        
        // Create Price domain object
        Price price = new Price(
            request.getIdClient(),
            request.getIdModel(),
            request.getAreas(),
            priceTotal,
            LocalDateTime.now(),
            LocalDateTime.now()
        );
        
        System.out.println("Area total: " + totalArea);
        System.err.println("Precio total: " + priceTotal);
        
        // Save price in DB
        Price savedPrice = priceModelPort.savePrice(price);
        
        // Map to Response
        return new PriceResponse(
            savedPrice.getId(),
            savedPrice.getIdClient(),
            savedPrice.getIdModel(),
            savedPrice.getPrice(),
            savedPrice.getAreas()
        );
    }
}
