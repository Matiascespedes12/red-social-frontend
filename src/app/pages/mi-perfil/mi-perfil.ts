import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth';
import { PublicacionesService } from '../../services/publicaciones';
import { PublicacionCard } from '../../components/publicacion-card/publicacion-card';

@Component({
  selector: 'app-mi-perfil',
  imports: [DatePipe, MatCardModule, MatSnackBarModule, PublicacionCard],
  template: `
    <div class="contenedor">
      <mat-card class="perfil">
        <div class="cabecera">
          @if (foto) {
            <img class="foto" [src]="foto" alt="Foto de perfil" />
          } @else {
            <div class="foto sin-foto">{{ usuario?.nombre?.[0] }}</div>
          }
          <div>
            <h2>{{ usuario?.nombre }} {{ usuario?.apellido }}</h2>
            <p class="alias">@{{ usuario?.nombreUsuario }} · {{ usuario?.perfil }}</p>
          </div>
        </div>
        <mat-card-content>
          <p><strong>Correo:</strong> {{ usuario?.correo }}</p>
          <p><strong>Fecha de nacimiento:</strong> {{ usuario?.fechaNacimiento | date: 'dd/MM/yyyy' }}</p>
          @if (usuario?.descripcion) {
            <p><strong>Descripción:</strong> {{ usuario?.descripcion }}</p>
          }
        </mat-card-content>
      </mat-card>

      <h3>Mis últimas publicaciones</h3>
      @for (pub of items(); track pub._id) {
        <app-publicacion-card
          [publicacion]="pub"
          (alternarMeGusta)="alternarMeGusta($event)"
          (eliminar)="eliminar($event)"
        />
      } @empty {
        <p class="vacio">Todavía no hiciste publicaciones.</p>
      }
    </div>
  `,
  styles: `
    .contenedor { max-width: 680px; margin: 24px auto; padding: 0 16px; }
    .perfil { padding: 16px; margin-bottom: 24px; }
    .cabecera { display: flex; align-items: center; gap: 16px; margin-bottom: 8px; }
    .foto { width: 88px; height: 88px; border-radius: 50%; object-fit: cover; }
    .sin-foto { display: flex; align-items: center; justify-content: center; background: #0b5ec2; color: #fff; font-size: 36px; }
    h2 { margin: 0; }
    .alias { margin: 4px 0 0; opacity: 0.7; }
    .vacio { text-align: center; opacity: 0.7; }
  `,
})
export class MiPerfil implements OnInit {
  private auth = inject(AuthService);
  private servicio = inject(PublicacionesService);
  private snack = inject(MatSnackBar);

  usuario = this.auth.usuario;
  foto = this.servicio.urlImagen(this.auth.usuario?.imagenPerfil);
  items = signal<any[]>([]);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.servicio.listar('fecha', 0, 3, this.usuario._id).subscribe({
      next: (res) => this.items.set(res.items),
      error: (e) => this.aviso(e.error?.message ?? 'No se pudieron cargar tus publicaciones'),
    });
  }

  alternarMeGusta(pub: any) {
    const leGusta = (pub.meGusta ?? []).some((m: any) => m.usuario === this.usuario._id);
    const llamada = leGusta
      ? this.servicio.quitarMeGusta(pub._id)
      : this.servicio.darMeGusta(pub._id);
    llamada.subscribe({
      next: (res) =>
        this.items.update((lista) =>
          lista.map((p) =>
            p._id === pub._id
              ? { ...p, meGusta: res.meGusta, cantidadMeGusta: res.cantidadMeGusta }
              : p,
          ),
        ),
      error: (e) => this.aviso(e.error?.message ?? 'No se pudo actualizar el me gusta'),
    });
  }

  eliminar(pub: any) {
    this.servicio.eliminar(pub._id).subscribe({
      next: () => {
        this.aviso('Publicación eliminada');
        this.cargar();
      },
      error: (e) => this.aviso(e.error?.message ?? 'No se pudo eliminar'),
    });
  }

  private aviso(texto: string) {
    this.snack.open(texto, 'Cerrar', { duration: 4000 });
  }
}

