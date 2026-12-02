import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth';
import { PublicacionesService } from '../../services/publicaciones';
import { PublicacionCard } from '../../components/publicacion-card/publicacion-card';
import { TiempoRelativoPipe } from '../../pipes/tiempo-relativo';

@Component({
  selector: 'app-mi-perfil',
  imports: [DatePipe, RouterLink, MatCardModule, MatSnackBarModule, PublicacionCard, TiempoRelativoPipe],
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

        @if (comentarios()[pub._id]; as com) {
          <div class="comentarios">
            <h4>Comentarios ({{ com.total }})</h4>
            @for (c of com.items; track c._id) {
              <div class="comentario">
                <strong>{{ c.usuario?.nombreUsuario ?? 'usuario' }}</strong>
                <span class="fecha">
                  · {{ c.createdAt | tiempoRelativo }}
                  @if (c.modificado) { (editado) }
                </span>
                <p>{{ c.mensaje }}</p>
              </div>
            } @empty {
              <p class="vacio">Esta publicación todavía no tiene comentarios.</p>
            }
            @if (com.total > com.items.length) {
              <a class="ver-todos" [routerLink]="['/publicaciones', pub._id]">
                Ver los {{ com.total }} comentarios
              </a>
            }
          </div>
        }
      } @empty {
        <p class="vacio">Todavía no hiciste publicaciones.</p>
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
    .vacio { opacity: 0.7; }
    .comentarios { margin: -8px 0 28px; padding: 12px 16px; border-left: 3px solid #0b5ec2; background: rgba(11, 94, 194, 0.05); }
    .comentarios h4 { margin: 0 0 8px; }
    .comentario { margin-bottom: 8px; }
    .comentario p { margin: 2px 0 0; }
    .fecha { opacity: 0.6; font-size: 12px; }
    .ver-todos { font-size: 14px; }
  `,
})
export class MiPerfil implements OnInit {
  private auth = inject(AuthService);
  private servicio = inject(PublicacionesService);
  private snack = inject(MatSnackBar);

  usuario = this.auth.usuario;
  foto = this.servicio.urlImagen(this.auth.usuario?.imagenPerfil);
  items = signal<any[]>([]);
  comentarios = signal<Record<string, { items: any[]; total: number }>>({});

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.servicio.listar('fecha', 0, 3, this.usuario._id).subscribe({
      next: (res) => {
        this.items.set(res.items);
        this.comentarios.set({});
        for (const pub of res.items) this.cargarComentarios(pub._id);
      },
      error: (e) => this.aviso(e.error?.message ?? 'No se pudieron cargar tus publicaciones'),
    });
  }

  private cargarComentarios(id: string) {
    this.servicio.listarComentarios(id, 0, 5).subscribe({
      next: (res) => this.comentarios.update((c) => ({ ...c, [id]: res })),
      error: (e) => this.aviso(e.error?.message ?? 'No se pudieron cargar los comentarios'),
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
