import { Injectable } from '@angular/core';
import { Model3dService } from './api-services';
import { PriceRequest } from '../features/model/DTO/PriceRequest';

/** Servicio wrapper para generar reportes de precio.
 *  Delega en Model3dService.generateReport() y maneja errores basicos. */
@Injectable({
  providedIn: 'root',
})
export class ReportServiceService {
  
  constructor(private model3dService: Model3dService){
  }

  generateReport(request: PriceRequest){
    try{
      console.log("Enviando al back");
    return this.model3dService.generateReport(request);
    }catch(e){
      console.log("Error", e)
      return null;
    }
  }

  /**
   * Actualiza una cotización existente
   */
  updateReport(priceId: number, request: PriceRequest) {
    try {
      console.log("Actualizando cotización ID:", priceId);
      return this.model3dService.updateReport(priceId, request);
    } catch(e) {
      console.log("Error actualizando cotización", e)
      return null;
    }
  }
} 
