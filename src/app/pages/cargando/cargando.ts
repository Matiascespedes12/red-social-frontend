import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-cargando',
  imports: [MatProgressSpinnerModule],
  template: `
    <div class="pantalla">
      <mat-spinner diameter="56"></mat-spinner>
      <p>Cargando...</p>
    </div>
  `,
  styles: `
    .pantalla { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 80vh; gap: 16px; }
  `,
})
export class Cargando implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);

  ngOnInit() {
    if (!this.auth.estaLogueado) {
      this.router.navigate(['/login']);
      return;
    }
    this.auth.autorizar().subscribe({
      next: () => this.router.navigate(['/publicaciones']),
      error: () => {
        this.auth.cerrarSesion();
        this.router.navigate(['/login']);
      },
    });
  }
}
