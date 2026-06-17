import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { AdminPreciosComponent } from './admin-precios.component';
import { AdminService } from '../../../../../core/services/admin.service';

describe('AdminPreciosComponent', () => {
  let component: AdminPreciosComponent;
  let fixture: ComponentFixture<AdminPreciosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPreciosComponent],
      providers: [
        {
          provide: AdminService,
          useValue: {
            getPreciosMateriales: () => of([{
              uuid: '00000000-0000-0000-0000-000000000001',
              typeMaterial: 'bloqueplas',
              description: 'Bloque completo',
              price: 30000,
              updatedAt: '2026-03-01T00:00:00'
            }]),
            getPrecioPorTipo: () => of({}),
            actualizarPrecio: () => of({
              uuid: '00000000-0000-0000-0000-000000000001',
              typeMaterial: 'block-full',
              description: 'Bloque completo',
              price: 35000,
              updatedAt: '2026-03-02T00:00:00'
            })
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminPreciosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
