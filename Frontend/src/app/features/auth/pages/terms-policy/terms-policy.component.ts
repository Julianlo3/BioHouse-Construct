import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-terms-policy',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './terms-policy.component.html',
  styleUrl: './terms-policy.component.css'
})
export class TermsPolicyComponent {
  @Output() accepted = new EventEmitter<void>();
  @Output() closed = new EventEmitter<void>();

  acceptTerms() {
    this.accepted.emit();
  }

  closeTerms() {
    this.closed.emit();
  }
}
