import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Model3d } from '../../model3d/model3d';

@Component({
  selector: 'app-start',
  standalone: true,
  imports: [Model3d],
  templateUrl: './start.html',
  styleUrl: './start.css',
})
export class Start implements OnInit {
  modelId: number | null = null;

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.modelId = params['modelId'] ? Number(params['modelId']) : null;
    });
  }
}
