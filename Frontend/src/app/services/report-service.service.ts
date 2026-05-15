import { Injectable } from '@angular/core';
import { Model3dService } from './api-services';
import { ReportRequest } from '../features/model/DTO/ReportRequest';

@Injectable({
  providedIn: 'root',
})
export class ReportServiceService {
  
  constructor(private model3dService: Model3dService){
  }

  generateReport(request: ReportRequest){
    try{
      console.log("Enviando al back");
    return this.model3dService.generateReport(request);
    }catch(e){
      console.log("Error", e)
      return null;
    }
  }
} 
