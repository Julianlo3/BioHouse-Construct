import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-client-ayuda',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="help-container animate-fade">
      <div class="help-header">
        <h1 class="help-title">Centro de Ayuda y Soporte</h1>
        <p class="help-subtitle">Aquí encontrarás documentación y manuales oficiales para sacar el máximo provecho a Biohouse.</p>
      </div>

      <div class="help-content-grid">
        <!-- Tarjeta del Manual General -->
        <div class="help-card">
          <div class="card-icon-wrapper client-manual">
            <span class="card-icon">📄</span>
          </div>
          <h3 class="card-title">Manual de Usuario (Vistas y Cuenta)</h3>
          <p class="card-desc">
            Aprende a navegar por tu panel de control, gestionar tus datos de perfil, visualizar el historial de proyectos y exportar cotizaciones detalladas en formato PDF.
          </p>
          <a href="/assets/manuales/Manual de usuario-Cliente.pdf" download="Manual_Usuario_Cliente.pdf" class="btn-download-action">
            📥 Descargar Manual General (PDF)
          </a>
        </div>

        <!-- Tarjeta del Manual de Modelado -->
        <div class="help-card">
          <div class="card-icon-wrapper model-manual">
            <span class="card-icon">🖥️</span>
          </div>
          <h3 class="card-title">Manual del Modelador 3D</h3>
          <p class="card-desc">
            Guía detallada paso a paso para diseñar tu estructura 3D. Aprende a colocar bloques Bloqueplas, levantar paredes, añadir puertas y ventanas, y crear múltiples pisos.
          </p>
          <a href="/assets/manuales/Manual de modelado.pdf" download="Manual_de_modelado.pdf" class="btn-download-action model-btn">
            📥 Descargar Manual 3D (PDF)
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .animate-fade {
      animation: fadeInUp 0.4s ease both;
    }
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(16px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .help-container {
      max-width: 1000px;
      margin: 0 auto;
      padding: 2.5rem 2rem;
    }
    .help-header {
      margin-bottom: 2.5rem;
      text-align: center;
    }
    .help-title {
      font-size: 1.75rem;
      font-weight: 800;
      color: #0f172a;
      margin: 0 0 0.5rem;
    }
    .help-subtitle {
      font-size: 0.95rem;
      color: #64748b;
      margin: 0;
    }
    .help-content-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 2rem;
    }
    .help-card {
      background: white;
      border: 1px solid #e8edf2;
      border-radius: 1.25rem;
      padding: 2.25rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      transition: all 0.25s ease;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02), 0 2px 4px -1px rgba(0,0,0,0.02);
    }
    .help-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 30px rgba(0,0,0,0.06);
    }
    .card-icon-wrapper {
      width: 60px;
      height: 60px;
      border-radius: 1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 1.25rem;
    }
    .client-manual {
      background: rgba(52, 168, 83, 0.08);
      border: 1px solid rgba(52, 168, 83, 0.15);
    }
    .model-manual {
      background: rgba(59, 130, 246, 0.08);
      border: 1px solid rgba(59, 130, 246, 0.15);
    }
    .card-icon {
      font-size: 1.75rem;
    }
    .card-title {
      font-size: 1.15rem;
      font-weight: 750;
      color: #0f172a;
      margin: 0 0 0.75rem;
    }
    .card-desc {
      font-size: 0.875rem;
      color: #64748b;
      line-height: 1.6;
      margin: 0 0 1.75rem;
      flex-grow: 1;
    }
    .btn-download-action {
      width: 100%;
      background: #34a853;
      color: white;
      text-decoration: none;
      padding: 0.8rem;
      border-radius: 0.75rem;
      font-weight: 700;
      font-size: 0.875rem;
      transition: all 0.2s;
      box-shadow: 0 4px 12px rgba(52,168,83,0.2);
    }
    .btn-download-action:hover {
      background: #2d9247;
      transform: translateY(-1px);
      box-shadow: 0 6px 16px rgba(52,168,83,0.3);
    }
    .model-btn {
      background: linear-gradient(to right, #34a853, #b4d435);
      box-shadow: 0 4px 12px rgba(52,168,83,0.25);
    }
    .model-btn:hover {
      background: linear-gradient(to right, #2d9247, #a1c225);
      box-shadow: 0 6px 16px rgba(52,168,83,0.35);
    }
    @media (max-width: 480px) {
      .help-container {
        padding: 1.5rem 1rem;
      }
      .help-title {
        font-size: 1.4rem;
      }
      .help-card {
        padding: 1.5rem;
      }
    }
  `]
})
export class HelpClientComponent {}
