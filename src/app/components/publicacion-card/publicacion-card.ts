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
        <a mat-card-avatar class="avatar" [routerLink]="perfilLink()">
          @if (foto()) {
            <img [src]="foto()" alt="Foto de perfil" />
          } @else {
            <span>{{ inicial() }}</span>
          }
        </a>
        <mat-card-title>
          <a class="titulo" [routerLink]="['/publicaciones', publicacion()._id]">{{ publicacion().titulo }}</a>
        </mat-card-title>
        <mat-card-subtitle>
          <a class="autor" [routerLink]="perfilLink()">{{ publicacion().usuario?.nombreUsuario }}</a>
          · {{ publicacion().createdAt | date: 'dd/MM/yyyy HH:mm' }}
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
    img[mat-card-image] { max-height: 360px; object-fit: cover; }
    .titulo, .autor { color: inherit; text-decoration: none; }
    .autor { font-weight: 600; }
    .autor:hover, .titulo:hover { text-decoration: underline; }
    .avatar { width: 40px; height: 40px; border-radius: 50%; overflow: hidden; display: flex; align-items: center; justify-content: center; background: #0b5ec2; color: #fff; text-decoration: none; flex-shrink: 0; }
    .avatar img { width: 100%; height: 100%; object-fit: cover; }
  `,
})
export class PublicacionCard {
  private auth = inject(AuthService);
  private servicio = inject(PublicacionesService);

  publicacion = input.required<any>();
  alternarMeGusta = output<any>();
  eliminar = output<any>();

  urlImagen = computed(() => this.servicio.urlImagen(this.publicacion().imagen));
  foto = computed(() => this.servicio.urlImagen(this.publicacion().usuario?.imagenPerfil));
  inicial = computed(() => (this.publicacion().usuario?.nombreUsuario ?? '?')[0]?.toUpperCase());

  perfilLink = computed(() => {
    const id = this.publicacion().usuario?._id;
    return id === this.auth.usuario?._id ? ['/mi-perfil'] : ['/perfil', id];
  });

  leGusta = computed(() =>
    (this.publicacion().meGusta ?? []).some((m: any) => m.usuario === this.auth.usuario?._id),
  );

  puedeEliminar = computed(
    () => this.auth.esAdmin || this.publicacion().usuario?._id === this.auth.usuario?._id,
  );
}
