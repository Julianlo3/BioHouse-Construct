import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Model3dService } from '../../../../../services/api-services';
import { AuthService } from '../../../../../core/services/auth.service';
import { Model3DResponseUnique } from '../../../../model/DTO/dto';
import colombiaRaw from '../../../../../assets/colombia.json';
import { PdfService } from '../../../../../core/services/pdf.service';
import { PriceRequest } from '../../../../model/DTO/dto';



@Component({
  selector: 'app-my-projects',
  imports: [CommonModule, FormsModule],
  templateUrl: './my-projects.component.html',
  styleUrl: './my-projects.component.css'
})
export class MyProjectsComponent implements OnInit {
  constructor(
    private router: Router,
    private model3dService: Model3dService,
    private authService: AuthService,
    private pdfService: PdfService
  ) { }

  ngOnInit(): void {
    this.departments = this.colombiaData.map(d => d.departamento);
    this.loadProjects();
  }

  goToNewProject(): void {
    this.router.navigate(['/client/new-project']);
  }

  showDeleteModal = false;
  projectToDelete: Model3DResponseUnique | null = null;

  showEditModal = false;
  showMobileWarning = false;
  pendingModelId: number | null = null;
  editId: number = 0;
  editTitle: string = '';
  editDescription: string = '';
  editCity: string = '';
  editDepartment: string = '';

  searchTerm = '';
  selectedStatus = '';

  departments: string[] = [];
  editCities: string[] = [];
  colombiaData: any[] = colombiaRaw;

  projects: Model3DResponseUnique[] = [];
  isLoading = true;

  isMobileDevice(): boolean {
    if (typeof window !== 'undefined') {
      const userAgentCheck = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      const widthCheck = window.innerWidth < 1024;
      return userAgentCheck || widthCheck;
    }
    return false;
  }

  loadProjects(): void {
    const user = this.authService.getUser();
    if (!user) {
      this.isLoading = false;
      return;
    }
    this.isLoading = true;
    this.model3dService.listModelsByUser({ id: user.id, username: user.nombre || user.email, email: user.email })
      .subscribe({
        next: (models: Model3DResponseUnique[]) => {
          this.projects = models;
          this.isLoading = false;
        },
        error: (_err: any) => {
          console.error('Error loading projects');
          this.isLoading = false;
        }
      });
  }

  get filteredProjects(): Model3DResponseUnique[] {
    return this.projects.filter(p => {
      const matchName = (p.title || '').toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchName;
    });
  }

  openModel(modelId: number): void {
    if (this.isMobileDevice()) {
      this.pendingModelId = modelId;
      this.showMobileWarning = true;
    } else {
      this.router.navigate(['/new-project/start'], {
        queryParams: { modelId }
      });
    }
  }

  continueToModel(): void {
    if (this.pendingModelId) {
      this.router.navigate(['/new-project/start'], {
        queryParams: { modelId: this.pendingModelId }
      });
    }
    this.showMobileWarning = false;
    this.pendingModelId = null;
  }

  cancelMobileWarning(): void {
    this.showMobileWarning = false;
    this.pendingModelId = null;
  }

  getBadgeClass(_status: string): string {
    return 'badge-completado';
  }

  editModel(project: Model3DResponseUnique): void {
    this.editId = project.id;
    this.editTitle = project.title || '';
    this.editDescription = project.description || '';
    this.editDepartment = project.department || '';
    this.editCity = project.city || '';

    if (this.editDepartment) {
      const dept = this.colombiaData.find(d => d.departamento === this.editDepartment);
      this.editCities = dept ? dept.ciudades : [];
    } else {
      this.editCities = [];
    }

    this.showEditModal = true;
  }

  onEditDepartmentChange(): void {
    const dept = this.colombiaData.find(d => d.departamento === this.editDepartment);
    this.editCities = dept ? dept.ciudades : [];
    this.editCity = '';
  }

  cancelEdit(): void {
    this.showEditModal = false;
  }

  confirmEdit(): void {
    if (!this.editTitle.trim()) {
      window.alert('El título es obligatorio');
      return;
    }
    const user = this.authService.getUser();
    if (!user) {
      window.alert('Debes iniciar sesión');
      return;
    }
    const modelToUpdate = {
      id: this.editId,
      title: this.editTitle,
      description: this.editDescription,
      city: this.editCity,
      department: this.editDepartment,
      materials: [],
      wallSegments: [],
      modifications: [],
      floors: [],
      owner: { id: user.id, username: user.nombre || user.email, email: user.email }
    };
    this.model3dService.updateModel(modelToUpdate).subscribe({
      next: () => {
        const proj = this.projects.find(p => p.id === this.editId);
        if (proj) {
          proj.title = this.editTitle;
          proj.description = this.editDescription;
          proj.city = this.editCity;
          proj.department = this.editDepartment;
        }
        this.showEditModal = false;
      },
      error: (err: any) => {
        console.error('Error al actualizar proyecto:', err);
        window.alert('Error al actualizar el proyecto');
      }
    });
  }

  confirmDelete(project: Model3DResponseUnique): void {
    this.projectToDelete = project;
    this.showDeleteModal = true;
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.projectToDelete = null;
  }

  deleteProject(): void {
    if (this.projectToDelete) {
      const request = { id: this.projectToDelete.id, title: '', description: '' };
      this.model3dService.deleteModel(request).subscribe({
        next: () => {
          this.projects = this.projects.filter(p => p.id !== this.projectToDelete!.id);
          this.showDeleteModal = false;
          this.projectToDelete = null;
        },
        error: (_err: any) => console.error('Error deleting project')
      });
    }
  }

  exportToPDF(project: Model3DResponseUnique): void {
    const request = { id: project.id, title: '', description: '' };
    this.model3dService.findModel(request).subscribe({
      next: (fullModel) => {
        const floors = fullModel.floors || [];
        const areas = floors.map(f => f.area);
        const totalArea = areas.reduce((sum, current) => sum + current, 0);

        const user = this.authService.getUser();
        const priceReq: PriceRequest = {
          idClient: project.ownerId || (user ? user.id : 1),
          idPModel: project.id,
          areas: areas
        };

        this.model3dService.generateReport(priceReq).subscribe({
          next: (response: any) => {
            const mappedData = {
              name: project.title || 'Proyecto sin nombre',
              date: new Date().toLocaleDateString(),
              status: project.state || 'Guardado',
              area: totalArea,
              floors: floors.length,
              price: response.priceTotal || 0
            };
            this.pdfService.exportToPDF(mappedData, 'Proyecto');
          },
          error: (err) => {
            console.error('Error calculando precio para reporte', err);
            window.alert('Hubo un error al calcular el precio del proyecto.');
          }
        });
      },
      error: (err) => {
        console.error('Error cargando detalles del proyecto', err);
        window.alert('No se pudo cargar la información completa del proyecto.');
      }
    });
  }

}