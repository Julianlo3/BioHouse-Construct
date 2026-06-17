import { Component, OnInit } from '@angular/core';
import { combineLatest, first, timer } from 'rxjs';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
    selector: 'app-root',
    imports: [RouterOutlet],
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  isLoading = true;

  constructor(private authService: AuthService) {}

  ngOnInit() {
    combineLatest([
      this.authService.loading$.pipe(first(v => !v)),
      timer(1200)
    ]).subscribe(() => {
      this.isLoading = false;
    });
  }
}
