import { Component, computed, inject, input, linkedSignal, output, untracked } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { AuthService } from '../../services/auth';
import { PublicacionesService } from '../../services/publicaciones';
import { DialogoService } from '../../services/dialogo';
import { CompartirDialog } from '../compartir-dialog/compartir-dialog';
import { TiempoRelativoPipe } from '../../pipes/tiempo-relativo';
import { RecortarPipe } from '../../pipes/recortar';
import { InicialesPipe } from '../../pipes/iniciales';
import { ResaltarDirective } from '../../directives/resaltar';

@Component({
  selector: 'app-publicacion-card',
  imports: [
    DatePipe,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    TiempoRelativoPipe,
    RecortarPipe,
    InicialesPipe,
    ResaltarDirective,
  ],
  template: `
    <mat-card class="card" appResaltar>
      @if (publicacion().compartidoPor?.length) {
        <div class="compartida">
          Compartida por
          @for (c of publicacion().compartidoPor; track $index) {
            <strong>{{ c.usuario?.nombreUsuario }}</strong>
            ({{ c.fecha | tiempoRelativo }}){{ $last ? '' : ',' }}
          }
        </div>
      }
      <mat-card-header>
        <a mat-card-avatar class="avatar" [routerLink]="perfilLink()">
          @if (foto()) {
            <img [src]="foto()" alt="Foto de perfil" />
          } @else {
            <span>{{ publicacion().usuario?.nombreUsuario | iniciales }}</span>
          }
        </a>
        <mat-card-title>
          <a class="titulo" [routerLink]="['/publicaciones', publicacion()._id]">{{ publicacion().titulo }}</a>
        </mat-card-title>
        <mat-card-subtitle>
          <a class="autor" [routerLink]="perfilLink()">{{ publicacion().usuario?.nombreUsuario }}</a>
          ·
          <span [title]="publicacion().createdAt | date: 'dd/MM/yyyy HH:mm'">{{
            publicacion().createdAt | tiempoRelativo
          }}</span>
          @if (guardada()) {
            <span class="chip">Guardada</span>
          }
        </mat-card-subtitle>
      </mat-card-header>

      @if (publicacion().imagen) {
        <img mat-card-image [src]="urlImagen()" alt="Imagen de la publicación" />
      }

      <mat-card-content>
        <p>{{ publicacion().mensaje | recortar: 280 }}</p>
      </mat-card-content>

      <mat-card-actions>
        <button mat-button (click)="alternarMeGusta.emit(publicacion())">
          {{ leGusta() ? '♥ Quitar me gusta' : '♡ Me gusta' }}
          ({{ publicacion().cantidadMeGusta }})
        </button>
        <button mat-button (click)="alternarGuardado()">
          {{ guardada() ? '★ Quitar de guardados' : '☆ Guardar' }}
          ({{ cantidadGuardados() }})
        </button>
        <button mat-button (click)="compartir()">
          ➤ Compartir ({{ cantidadCompartidos() }})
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
    .card { overflow: hidden; }
    mat-card-title, mat-card-subtitle, mat-card-content p { overflow-wrap: anywhere; word-break: break-word; }
    mat-card-header .mat-mdc-card-header-text { min-width: 0; }
    .card { margin-bottom: 16px; transition: background-color 0.2s; }
    img[mat-card-image] { max-height: 360px; object-fit: cover; }
    .titulo, .autor { color: inherit; text-decoration: none; }
    .autor { font-weight: 600; }
    .autor:hover, .titulo:hover { text-decoration: underline; }
    .avatar { width: 40px; height: 40px; border-radius: 50%; overflow: hidden; display: flex; align-items: center; justify-content: center; background: #0b5ec2; color: #fff; text-decoration: none; flex-shrink: 0; }
    .avatar img { width: 100%; height: 100%; object-fit: cover; }
    .compartida { padding: 8px 16px; font-size: 13px; background: rgba(11, 94, 194, 0.08); }
    .chip { margin-left: 8px; padding: 1px 8px; border-radius: 10px; font-size: 12px; background: #0b5ec2; color: #fff; }
  `,
})
export class PublicacionCard {
  private auth = inject(AuthService);
  private servicio = inject(PublicacionesService);
  private dialogo = inject(DialogoService);
  private dialog = inject(MatDialog);

  publicacion = input.required<any>();
  alternarMeGusta = output<any>();
  eliminar = output<any>();
  guardadoCambio = output<{ id: string; guardada: boolean }>();

  urlImagen = computed(() => this.servicio.urlImagen(this.publicacion().imagen));
  foto = computed(() => this.servicio.urlImagen(this.publicacion().usuario?.imagenPerfil));

  perfilLink = computed(() => {
    const id = this.publicacion().usuario?._id;
    return id === this.auth.usuario?._id ? ['/mi-perfil'] : ['/perfil', id];
  });

  leGusta = computed(() =>
    (this.publicacion().meGusta ?? []).some((m: any) => m.usuario === this.auth.usuario?._id),
  );

  guardada = linkedSignal({
    source: () => this.publicacion()._id,
    computation: () =>
      untracked(() =>
        (this.publicacion().guardados ?? []).some((g: any) => g.usuario === this.auth.usuario?._id),
      ),
  });
  cantidadGuardados = linkedSignal({
    source: () => this.publicacion()._id,
    computation: () => untracked(() => this.publicacion().cantidadGuardados ?? 0),
  });
  cantidadCompartidos = linkedSignal({
    source: () => this.publicacion()._id,
    computation: () => untracked(() => this.publicacion().cantidadCompartidos ?? 0),
  });

  puedeEliminar = computed(
    () => this.auth.esAdmin || this.publicacion().usuario?._id === this.auth.usuario?._id,
  );

  alternarGuardado() {
    const id = this.publicacion()._id;
    const llamada = this.guardada()
      ? this.servicio.quitarGuardado(id)
      : this.servicio.guardar(id);
    llamada.subscribe({
      next: (res) => {
        this.guardada.set(res.guardada);
        this.cantidadGuardados.set(res.cantidadGuardados);
        this.guardadoCambio.emit({ id, guardada: res.guardada });
      },
      error: (e) => this.dialogo.avisar(e.error?.message ?? 'No se pudo actualizar los guardados'),
    });
  }

  compartir() {
    const id = this.publicacion()._id;
    this.dialog
      .open(CompartirDialog, { width: '420px' })
      .afterClosed()
      .subscribe((usuario) => {
        if (!usuario) return;
        this.servicio.compartir(id, usuario._id).subscribe({
          next: () => {
            this.cantidadCompartidos.update((n) => n + 1);
            this.dialogo.avisar(`Compartiste la publicación con ${usuario.nombreUsuario}`, 'Compartida');
          },
          error: (e) => this.dialogo.avisar(e.error?.message ?? 'No se pudo compartir la publicación'),
        });
      });
  }
}
