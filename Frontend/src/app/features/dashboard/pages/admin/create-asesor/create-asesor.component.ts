import { Component } from '@angular/core';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators
} from '@angular/forms';

import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../../../core/services/admin.service';
import { HttpClient } from '@angular/common/http';
import { DataPolicyComponent } from '../../../../auth/pages/data-policy/data-policy.component';
import { TermsPolicyComponent } from '../../../../auth/pages/terms-policy/terms-policy.component';

@Component({
  selector: 'app-create-asesor',
  imports: [ReactiveFormsModule, CommonModule, DataPolicyComponent, TermsPolicyComponent],
  templateUrl: './create-asesor.component.html',
  styleUrl: './create-asesor.component.css'
})
export class CreateAsesorComponent {

  createAsesorForm: FormGroup;
  showModal = false;
  modalType: 'success' | 'error' = 'success';
  modalMessage = '';
  departamentos: any[] = [];
  municipiosDisponibles: any[] = [];
  showDataPolicy = false;
  showTermsPolicy = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private adminService: AdminService,
    private http: HttpClient
  ) {

    this.createAsesorForm = this.fb.group({

      nombre: [
        '',
        [Validators.required, Validators.minLength(2)]
      ],

      apellido: [
        '',
        [Validators.required, Validators.minLength(2)]
      ],

      telefono: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[0-9+\s\-]{8,15}$/)
        ]
      ],

      email: [
        '',
        [
          Validators.required,
          Validators.email
        ]
      ],

      departamento: [
        '',
        [
          Validators.required]
      ],

      municipio: [
        '',
        [Validators.required]
      ],

      terms: [
        false,
        [Validators.requiredTrue]
      ],

      dataPolicy: [
        false,
        [Validators.requiredTrue]
      ]
    });
  }


  // GETTERS

  get nombre() {
    return this.createAsesorForm.get('nombre');
  }

  get apellido() {
    return this.createAsesorForm.get('apellido');
  }

  get telefono() {
    return this.createAsesorForm.get('telefono');
  }

  get email() {
    return this.createAsesorForm.get('email');
  }

  get terms() {
    return this.createAsesorForm.get('terms');
  }

  get dataPolicy() {
    return this.createAsesorForm.get('dataPolicy');
  }

  openDataPolicy() {
    this.showDataPolicy = true;
  }

  closeDataPolicy() {
    this.showDataPolicy = false;
  }

  onDataPolicyAccepted() {
    this.createAsesorForm.patchValue({ dataPolicy: true });
    this.showDataPolicy = false;
  }

  openTermsPolicy() {
    this.showTermsPolicy = true;
  }

  closeTermsPolicy() {
    this.showTermsPolicy = false;
  }

  onTermsPolicyAccepted() {
    this.createAsesorForm.patchValue({ terms: true });
    this.showTermsPolicy = false;
  }

  // VOLVER

  goBack() {
    this.router.navigate(['/admin/asesores']);
  }

  ngOnInit(): void {
  this.cargarDepartamentos();
}
  // SUBMIT

  onSubmit() {
    console.log('form value:', this.createAsesorForm.value);

    if (this.createAsesorForm.invalid) {

      this.createAsesorForm.markAllAsTouched();
      return;
    }

    const formValue = this.createAsesorForm.value;

    const nuevoAsesor = {

      id: 0,

      nombre: formValue.nombre,

      apellido: formValue.apellido,

      email: formValue.email,

      telefono: formValue.telefono,

      departamento: formValue.departamento,

      municipio: formValue.municipio,

      estado: true
    };

  this.adminService.crearAsesor(nuevoAsesor)
    .subscribe({

      next: (response) => {

        this.modalType = 'success';
        this.modalMessage = 'Asesor creado exitosamente';
        this.showModal = true;

        console.log('✅ Asesor creado:', response);
      },

      error: (err) => {

        this.modalType = 'error';
        this.modalMessage = 'El correo ya está registrado';
        this.showModal = true;

        console.error('❌ Error al crear asesor:', err);
      }
    });
    }

    handleModalAction() {

    this.showModal = false;

    if (this.modalType === 'success') {
      this.goBack();
    }
  }

  cargarDepartamentos(): void {
    this.adminService.getDepartamentos().subscribe({
      next: (data) => this.departamentos = data,
      error: (err) => console.error('Error cargando departamentos', err)
    });
  }

  // Y arregla onDepartamentoChange:
  onDepartamentoChange(event: any): void {
    const deptName = event.target.value; // ← lee del evento, no del form

    console.log('deptName:', deptName); // ← confirma que llega el valor

    const departamento = this.departamentos.find(d => d.name === deptName);

    if (!departamento) {
      this.municipiosDisponibles = [];
      this.createAsesorForm.patchValue({ municipio: '' });
      return;
    }
    this.http
      .get<any[]>(`https://api-colombia.com/api/v1/Department/${departamento.id}/cities`)
      .subscribe({
        next: (municipios) => {
          this.municipiosDisponibles = municipios;
          this.createAsesorForm.patchValue({ municipio: '' });
        },
        error: (err) => console.error('Error cargando municipios', err)
      });
  }

}


