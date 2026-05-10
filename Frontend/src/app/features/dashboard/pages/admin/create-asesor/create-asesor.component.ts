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

@Component({
  selector: 'app-create-asesor',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './create-asesor.component.html',
  styleUrl: './create-asesor.component.css'
})
export class CreateAsesorComponent {

  createAsesorForm: FormGroup;
  showModal = false;
  modalType: 'success' | 'error' = 'success';
  modalMessage = '';
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private adminService: AdminService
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

      terms: [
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

  // VOLVER

  goBack() {
    this.router.navigate(['/admin/asesores']);
  }

  // SUBMIT

  onSubmit() {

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
}


