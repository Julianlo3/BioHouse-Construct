import { Component } from '@angular/core';
import { Details } from '../../../../layout/details/details';
import { InfoTools } from '../../../../layout/info-tools/info-tools';

@Component({
  selector: 'app-page-welcome',
  standalone: true,
  imports: [Details, InfoTools],
  templateUrl: './page-welcome.html',
  styleUrl: './page-welcome.css',
})
export class PageWelcome {}
