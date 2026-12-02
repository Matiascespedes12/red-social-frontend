import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { EstadisticasService, Punto } from '../../services/estadisticas';
import { Grafico } from '../../components/grafico/grafico';

interface Definicion {
  clave: string;
  titulo: string;
  tipo: 'pie' | 'bar' | 'line';
  horizontal?: boolean;
}

@Component({
  selector: 'app-estadisticas',
  imports: [FormsModule, RouterLink, MatButtonModule, MatCardModule, MatSnackBarModule, Grafico],
  template: `
    <div class="contenedor">
      <a mat-button routerLink="/dashboard/usuarios">← Volver a administración</a>
      <h2>Estadísticas</h2>

      <mat-card class="filtros">
        <label>Desde <input type="date" [(ngModel)]="desde" /></label>
        <label>Hasta <input type="date" [(ngModel)]="hasta" /></label>
        <button mat-flat-button (click)="cargar()">Aplicar</button>
      </mat-card>

      <div class="grilla">
        @for (g of definiciones; track g.clave) {
          <mat-card class="grafico">
            <mat-card-title>{{ g.titulo }}</mat-card-title>
            <mat-card-content>
              <app-grafico
                [tipo]="g.tipo"
                [horizontal]="g.horizontal ?? false"
                [datos]="datos()[g.clave] ?? []"
              />
            </mat-card-content>
          </mat-card>
        }
      </div>
    </div>
  `,
  styles: `
    .contenedor { max-width: 1100px; margin: 24px auto; padding: 0 16px 40px; }
    .filtros { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; padding: 16px; margin-bottom: 24px; }
    .filtros input { margin-left: 8px; padding: 6px; font: inherit; }
    .grilla { display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr)); gap: 16px; }
    .grafico { padding: 16px; }
    mat-card-title { margin-bottom: 12px; }
  `,
})
export class Estadisticas implements OnInit {
  private servicio = inject(EstadisticasService);
  private snack = inject(MatSnackBar);

  definiciones: Definicion[] = [
    { clave: 'publicaciones-por-usuario', titulo: 'Publicaciones por usuario', tipo: 'pie' },
    { clave: 'comentarios-por-dia', titulo: 'Comentarios por día', tipo: 'line' },
    { clave: 'comentarios-por-publicacion', titulo: 'Comentarios por publicación', tipo: 'bar' },
    { clave: 'ingresos-por-usuario', titulo: 'Ingresos por usuario', tipo: 'bar', horizontal: true },
    { clave: 'visitas-a-mi-perfil', titulo: 'Visitas a mi perfil', tipo: 'pie' },
    { clave: 'me-gusta-por-dia', titulo: 'Me gusta por día', tipo: 'line' },
  ];

  datos = signal<Record<string, Punto[]>>({});

  hasta = new Date().toLocaleDateString('en-CA');
  desde = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-CA');

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    if (this.desde && this.hasta && this.desde > this.hasta) {
      this.snack.open('La fecha "Desde" no puede ser posterior a "Hasta"', 'Cerrar', { duration: 4000 });
      return;
    }
    for (const def of this.definiciones) {
      this.servicio.obtener(def.clave, this.desde, this.hasta).subscribe({
        next: (puntos) => this.datos.update((d) => ({ ...d, [def.clave]: puntos })),
        error: (e) =>
          this.snack.open(e.error?.message ?? `No se pudo cargar "${def.titulo}"`, 'Cerrar', {
            duration: 4000,
          }),
      });
    }
  }
}
