import { Component, computed, inject, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../services/auth';
import { PublicacionesService } from '../../services/publicaciones';

@Component({
  selector: 'app-publicacion-card',
  imports: [DatePipe, RouterLink, MatCardModule, MatButtonModule],
  template: `
    <mat-card class="card">
      <mat-card-header>
        <mat-card-title>
          <a class="titulo" [routerLink]="['/publicaciones', publicacion()._id]">{{ publicacion().titulo }}</a>
        </mat-card-title>
        <mat-card-subtitle>
          {{ publicacion().usuario?.nombreUsuario }} ·
          {{ publicacion().createdAt | date: 'dd/MM/yyyy HH:mm' }}
        </mat-card-subtitle>
      </mat-card-header>

      @if (publicacion().imagen) {
        <img mat-card-image [src]="urlImagen()" alt="Imagen de la publicación" />
      }

      <mat-card-content>
        <p>{{ publicacion().mensaje }}</p>
      </mat-card-content>

      <mat-card-actions>
        <button mat-button (click)="alternarMeGusta.emit(publicacion())">
          {{ leGusta() ? '♥ Quitar me gusta' : '♡ Me gusta' }}
          ({{ publicacion().cantidadMeGusta }})
        </button>
        @if (puedeEliminar()) {
          <button mat-button color="warn" (click)="eliminar.emit(publicacion())">
            Eliminar
          </button>
        }
      </mat-card-actions>
    </mat-card>
  `,
  styles: `
    .card { margin-bottom: 16px; }
    img { max-height: 360px; object-fit: cover; }
    .titulo { color: inherit; text-decoration: none; }
  `,
})
export class PublicacionCard {
  private auth = inject(AuthService);
  private servicio = inject(PublicacionesService);

  publicacion = input.required<any>();
  alternarMeGusta = output<any>();
  eliminar = output<any>();

  urlImagen = computed(() => this.servicio.urlImagen(this.publicacion().imagen));

  leGusta = computed(() =>
    (this.publicacion().meGusta ?? []).some((m: any) => m.usuario === this.auth.usuario?._id),
  );

  puedeEliminar = computed(
    () => this.auth.esAdmin || this.publicacion().usuario?._id === this.auth.usuario?._id,
  );
}