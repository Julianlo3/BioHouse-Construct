import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import colombiaRaw from '../../assets/colombia.json';
import { Model3dService } from '../../services/api-services';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-info-tools',
  imports: [CommonModule, FormsModule],
  templateUrl: './info-tools.html',
  styleUrl: './info-tools.css',
})
export class InfoTools {
  showModal: boolean = false;
  showConfirmation: boolean = false;

  projectName: string = '';
  projectDescription: string = '';
  selectedDepartment: string = '';
  selectedCity: string = '';
  isCreating = false;

  departments: string[] = [];
  cities: string[] = [];

  colombiaData: any[] = colombiaRaw;

  constructor(
    private router: Router,
    private model3dService: Model3dService,
    private authService: AuthService
  ) {
    this.departments = this.colombiaData.map(d => d.departamento);
  }

  openModal(): void {
    this.showModal = true;
    this.showConfirmation = false;
  }

  closeModal(): void {
    this.showModal = false;
  }

  onDepartmentChange(): void {
    const dept = this.colombiaData.find(d => d.departamento === this.selectedDepartment);
    this.cities = dept ? dept.ciudades : [];
    this.selectedCity = '';
  }

  guardar(): void {
    if (!this.projectName || !this.selectedDepartment || !this.selectedCity) {
      alert("Por favor completa todos los campos antes de continuar.");
      return;
    }
    this.showConfirmation = true;
  }

  cancelarConfirmacion(): void {
    this.showConfirmation = false;
  }

  confirmar(): void {
    const user = this.authService.getUser();
    if (!user) {
      alert('Debes iniciar sesión primero.');
      return;
    }

    this.isCreating = true;

    const newModel = {
      id: 0,
      title: this.projectName,
      description: this.projectDescription,
      city: this.selectedCity,
      department: this.selectedDepartment,
      materials: [],
      wallSegments: [],
      modifications: [],
      floors: [],
      owner: { id: user.id, username: user.nombre || user.email, email: user.email }
    };

    this.model3dService.saveModel(newModel).subscribe({
      next: (response) => {
        this.showModal = false;
        this.isCreating = false;
        this.router.navigate(['/new-project/start'], {
          queryParams: { modelId: response.id }
        });
      },
      error: (err) => {
        console.error('Error al crear modelo:', err);
        this.isCreating = false;
        alert('Error al crear el proyecto. Intenta de nuevo.');
      }
    });
  }
}
