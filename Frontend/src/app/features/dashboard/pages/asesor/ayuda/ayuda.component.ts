import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-asesor-ayuda',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="help-container animate-fade">
      <div class="help-header">
        <h1 class="help-title">Centro de Ayuda - Asesor</h1>
        <p class="help-subtitle">Aquí encontrarás documentación y manuales oficiales exclusivos para tu rol de Asesor de Biohouse.</p>
      </div>

      <div class="help-content-grid">
        <!-- Tarjeta del Manual de Asesor -->
        <div class="help-card">
          <div class="card-icon-wrapper advisor-manual">
            <span class="card-icon">🧑‍💼</span>
          </div>
          <h3 class="card-title">Manual de Usuario (Asesor)</h3>
          <p class="card-desc">
            Aprende a gestionar la asignación de proyectos, revisar y actualizar cotizaciones de clientes, y administrar el seguimiento de cada propuesta técnica asignada a tu perfil.
          </p>
          <a href="/assets/manuales/Manual de usuario-Asesor.pdf" download="Manual_Usuario_Asesor.pdf" class="btn-download-action">
            📥 Descargar Manual de Asesor (PDF)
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
      max-width: 600px;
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
      display: flex;
      justify-content: center;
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
      width: 100%;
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
    .advisor-manual {
      background: rgba(234, 179, 8, 0.08);
      border: 1px solid rgba(234, 179, 8, 0.15);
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
    }
    .btn-download-action {
      width: 100%;
      background: #eab308;
      color: white;
      text-decoration: none;
      padding: 0.8rem;
      border-radius: 0.75rem;
      font-weight: 700;
      font-size: 0.875rem;
      transition: all 0.2s;
      box-shadow: 0 4px 12px rgba(234,179,8,0.25);
    }
    .btn-download-action:hover {
      background: #ca8a04;
      transform: translateY(-1px);
      box-shadow: 0 6px 16px rgba(234,179,8,0.35);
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
export class HelpAsesorComponent {}
