import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-data-policy',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './data-policy.component.html',
  styleUrl: './data-policy.component.css'
})
export class DataPolicyComponent {
  @Output() accepted = new EventEmitter<void>();
  @Output() closed = new EventEmitter<void>();

  acceptPolicy() {
    this.accepted.emit();
  }

  closePolicy() {
    this.closed.emit();
  }
}
