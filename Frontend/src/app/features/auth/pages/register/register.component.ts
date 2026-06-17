import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { DataPolicyComponent } from '../data-policy/data-policy.component';
import { TermsPolicyComponent } from '../terms-policy/terms-policy.component';
import { HttpClient } from '@angular/common/http';
import { AdminService } from '../../../../core/services/admin.service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, CommonModule, DataPolicyComponent, TermsPolicyComponent],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent implements OnInit {

  registerForm!: FormGroup;
  isGoogle = false;
  showDataPolicy = false;
  showTermsPolicy = false;

  departamentos: any[] = [];
  municipiosDisponibles: any[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private http: HttpClient,
    private adminService: AdminService
  ) {}

  ngOnInit(): void {
    this.isGoogle = this.authService.isGoogleUser();
    const profile = this.authService.getAuth0Profile();
    this.cargarDepartamentos();

    this.registerForm = this.fb.group({
      // Si es Google: precargado y deshabilitado
      nombre: [
        { value: this.isGoogle ? profile.nombre : '', disabled: this.isGoogle },
        [Validators.required, Validators.minLength(2)]
      ],
      apellido: [
        { value: this.isGoogle ? profile.apellido : '', disabled: this.isGoogle },
        [Validators.required, Validators.minLength(2)]
      ],
      // Teléfono siempre editable
      telefono: ['', [Validators.required, Validators.pattern(/^[0-9+\s\-]{8,15}$/)]],
      departamento: ['', [Validators.required]],
      municipio: ['', [Validators.required]],
      terms: [false, [Validators.requiredTrue]],
      dataPolicy: [false, [Validators.requiredTrue]]
    });
  }

  get nombre() { return this.registerForm.get('nombre'); }
  get apellido() { return this.registerForm.get('apellido'); }
  get telefono() { return this.registerForm.get('telefono'); }
  get terms() { return this.registerForm.get('terms'); }
  get dataPolicy() { return this.registerForm.get('dataPolicy'); }

  openDataPolicy() {
    this.showDataPolicy = true;
  }

  closeDataPolicy() {
    this.showDataPolicy = false;
  }

  onDataPolicyAccepted() {
    this.registerForm.patchValue({ dataPolicy: true });
    this.showDataPolicy = false;
  }

  openTermsPolicy() {
    this.showTermsPolicy = true;
  }

  closeTermsPolicy() {
    this.showTermsPolicy = false;
  }

  onTermsPolicyAccepted() {
    this.registerForm.patchValue({ terms: true });
    this.showTermsPolicy = false;
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  onSubmit() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    // getRawValue() incluye los campos disabled (nombre/apellido de Google)
    const data = this.registerForm.getRawValue();

    this.authService.completarPerfil(data).subscribe({
      next: (user) => {
        console.log('✅ Perfil completado:', user);
        this.authService.redirectByRole(user);
      },
      error: (err) => {
        console.error('❌ Error al completar perfil:', err);
      }
    });
  }

  cargarDepartamentos(): void {
    this.adminService.getDepartamentos().subscribe({
      next: (data) => this.departamentos = data,
      error: (err) => console.error('Error cargando departamentos', err)
    });
  }

  onDepartamentoChange(event: any): void {
    const departamentoName = event.target.value;

    const departamento = this.departamentos.find(
      d => d.name === departamentoName
    );

    if (!departamento) {
      this.municipiosDisponibles = [];
      return;
    }

    this.http
      .get<any[]>(`https://api-colombia.com/api/v1/Department/${departamento.id}/cities`)
      .subscribe({
        next: (cities) => {
          this.municipiosDisponibles = cities;

          this.registerForm.patchValue({
            municipio: ''
          });
        },
        error: (err) => {
          console.error('Error cargando municipios', err);
        }
      })
  }
}
