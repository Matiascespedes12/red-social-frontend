import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth';
import { PublicacionesService } from '../../services/publicaciones';
import { UsuariosService } from '../../services/usuarios';
import { PublicacionCard } from '../../components/publicacion-card/publicacion-card';

@Component({
  selector: 'app-perfil-usuario',
  imports: [DatePipe, RouterLink, MatButtonModule, MatCardModule, MatSnackBarModule, PublicacionCard],
  template: `
    <div class="contenedor">
      <a mat-button routerLink="/publicaciones">← Volver</a>

      @if (usuario(); as u) {
        <mat-card class="perfil">
          <div class="cabecera">
            @if (foto()) {
              <img class="foto" [src]="foto()" alt="Foto de perfil" />
            } @else {
              <div class="foto sin-foto">{{ u.nombre?.[0] }}</div>
            }
            <div>
              <h2>{{ u.nombre }} {{ u.apellido }}</h2>
              <p class="alias">@{{ u.nombreUsuario }} · {{ u.perfil }}</p>
            </div>
          </div>
          <mat-card-content>
            <p><strong>Correo:</strong> {{ u.correo }}</p>
            <p><strong>Fecha de nacimiento:</strong> {{ u.fechaNacimiento | date: 'dd/MM/yyyy' }}</p>
            @if (u.descripcion) {
              <p><strong>Descripción:</strong> {{ u.descripcion }}</p>
            }
          </mat-card-content>
        </mat-card>

        <h3>Últimas publicaciones</h3>
        @for (pub of items(); track pub._id) {
          <app-publicacion-card
            [publicacion]="pub"
            (alternarMeGusta)="alternarMeGusta($event)"
            (eliminar)="eliminar($event)"
          />
        } @empty {
          <p class="vacio">Este usuario todavía no hizo publicaciones.</p>
        }
      }
    </div>
  `,
  styles: `
    .contenedor { max-width: 680px; margin: 24px auto; padding: 0 16px 40px; }
    .perfil { padding: 16px; margin-bottom: 24px; }
    .cabecera { display: flex; align-items: center; gap: 16px; margin-bottom: 8px; }
    .foto { width: 88px; height: 88px; border-radius: 50%; object-fit: cover; }
    .sin-foto { display: flex; align-items: center; justify-content: center; background: #0b5ec2; color: #fff; font-size: 36px; }
    h2 { margin: 0; }
    .alias { margin: 4px 0 0; opacity: 0.7; }
    .vacio { text-align: center; opacity: 0.7; }
  `,
})
export class PerfilUsuario implements OnInit {
  private auth = inject(AuthService);
  private servicio = inject(PublicacionesService);
  private usuarios = inject(UsuariosService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private snack = inject(MatSnackBar);

  usuario = signal<any>(null);
  items = signal<any[]>([]);
  foto = signal('');

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id') ?? '';
      if (id === this.auth.usuario?._id) {
        this.router.navigate(['/mi-perfil']);
        return;
      }
      this.usuario.set(null);
      this.items.set([]);
      this.usuarios.perfil(id).subscribe({
        next: (u) => {
          this.usuario.set(u);
          this.foto.set(this.servicio.urlImagen(u.imagenPerfil));
          this.cargar(id);
        },
        error: (e) => {
          this.aviso(e.error?.message ?? 'No se pudo cargar el perfil');
          this.router.navigate(['/publicaciones']);
        },
      });
    });
  }

  cargar(id: string) {
    this.servicio.listar('fecha', 0, 3, id).subscribe({
      next: (res) => this.items.set(res.items),
      error: (e) => this.aviso(e.error?.message ?? 'No se pudieron cargar las publicaciones'),
    });
  }

  alternarMeGusta(pub: any) {
    const leGusta = (pub.meGusta ?? []).some((m: any) => m.usuario === this.auth.usuario?._id);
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
        this.cargar(this.usuario()._id);
      },
      error: (e) => this.aviso(e.error?.message ?? 'No se pudo eliminar'),
    });
  }

  private aviso(texto: string) {
    this.snack.open(texto, 'Cerrar', { duration: 4000 });
  }
}
