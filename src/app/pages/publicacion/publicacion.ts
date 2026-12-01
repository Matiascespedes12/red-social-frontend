import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth';
import { PublicacionesService } from '../../services/publicaciones';
import { PublicacionCard } from '../../components/publicacion-card/publicacion-card';

@Component({
  selector: 'app-publicacion-detalle',
  imports: [FormsModule, DatePipe, RouterLink, MatButtonModule, MatCardModule, MatSnackBarModule, PublicacionCard],
  template: `
    <div class="contenedor">
      <a mat-button routerLink="/publicaciones">← Volver</a>

      @if (pub(); as p) {
        <app-publicacion-card
          [publicacion]="p"
          (alternarMeGusta)="alternarMeGusta()"
          (eliminar)="eliminar()"
        />

        <h3>Comentarios ({{ total() }})</h3>

        <mat-card class="nuevo">
          <textarea class="campo" rows="2" placeholder="Escribí un comentario" [(ngModel)]="texto"></textarea>
          <div><button mat-flat-button (click)="comentar()">Comentar</button></div>
        </mat-card>

        @for (c of comentarios(); track c._id) {
          <mat-card class="comentario">
            <div class="meta">
              <strong>{{ c.usuario?.nombreUsuario }}</strong>
              · {{ c.createdAt | date: 'dd/MM/yyyy HH:mm' }}
              @if (c.modificado) { <em>(editado)</em> }
            </div>

            @if (editandoId() === c._id) {
              <textarea class="campo" rows="2" [(ngModel)]="textoEdicion"></textarea>
              <div>
                <button mat-flat-button (click)="guardarEdicion(c)">Guardar</button>
                <button mat-button (click)="editandoId.set(null)">Cancelar</button>
              </div>
            } @else {
              <p class="mensaje">{{ c.mensaje }}</p>
              @if (c.usuario?._id === auth.usuario?._id) {
                <div><button mat-button (click)="editar(c)">Editar</button></div>
              }
            }
          </mat-card>
        } @empty {
          <p class="vacio">Todavía no hay comentarios.</p>
        }

        @if (comentarios().length < total()) {
          <div class="mas"><button mat-stroked-button (click)="cargarComentarios()">Cargar más</button></div>
        }
      }
    </div>
  `,
  styles: `
    .contenedor { max-width: 680px; margin: 24px auto; padding: 0 16px 40px; }
    .nuevo, .comentario { padding: 12px 16px; margin-bottom: 12px; }
    .campo { display: block; width: 100%; box-sizing: border-box; margin: 8px 0; padding: 10px; font: inherit; }
    .meta { opacity: 0.8; font-size: 14px; }
    .mensaje { margin: 8px 0; white-space: pre-wrap; }
    .vacio { text-align: center; opacity: 0.7; }
    .mas { text-align: center; margin-top: 8px; }
  `,
})
export class PublicacionDetalle implements OnInit {
  auth = inject(AuthService);
  private servicio = inject(PublicacionesService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private snack = inject(MatSnackBar);

  private id = '';
  private limite = 5;

  pub = signal<any>(null);
  comentarios = signal<any[]>([]);
  total = signal(0);
  editandoId = signal<string | null>(null);

  texto = '';
  textoEdicion = '';

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id') ?? '';
    this.servicio.obtener(this.id).subscribe({
      next: (p) => {
        this.pub.set(p);
        this.cargarComentarios();
      },
      error: (e) => {
        this.aviso(e.error?.message ?? 'No se pudo cargar la publicación');
        this.router.navigate(['/publicaciones']);
      },
    });
  }

  cargarComentarios() {
    this.servicio.listarComentarios(this.id, this.comentarios().length, this.limite).subscribe({
      next: (res) => {
        this.comentarios.update((lista) => [...lista, ...res.items]);
        this.total.set(res.total);
      },
      error: (e) => this.aviso(e.error?.message ?? 'No se pudieron cargar los comentarios'),
    });
  }

  comentar() {
    if (!this.texto.trim()) {
      this.aviso('El comentario no puede estar vacío');
      return;
    }
    this.servicio.crearComentario(this.id, this.texto).subscribe({
      next: (nuevo) => {
        this.comentarios.update((lista) => [nuevo, ...lista]);
        this.total.update((t) => t + 1);
        this.texto = '';
      },
      error: (e) => this.aviso(e.error?.message ?? 'No se pudo comentar'),
    });
  }

  editar(c: any) {
    this.editandoId.set(c._id);
    this.textoEdicion = c.mensaje;
  }

  guardarEdicion(c: any) {
    if (!this.textoEdicion.trim()) {
      this.aviso('El comentario no puede estar vacío');
      return;
    }
    this.servicio.modificarComentario(c._id, this.textoEdicion).subscribe({
      next: (actualizado) => {
        this.comentarios.update((lista) => lista.map((x) => (x._id === c._id ? actualizado : x)));
        this.editandoId.set(null);
        this.aviso('Comentario editado');
      },
      error: (e) => this.aviso(e.error?.message ?? 'No se pudo editar'),
    });
  }

  alternarMeGusta() {
    const p = this.pub();
    const leGusta = (p.meGusta ?? []).some((m: any) => m.usuario === this.auth.usuario?._id);
    const llamada = leGusta
      ? this.servicio.quitarMeGusta(p._id)
      : this.servicio.darMeGusta(p._id);
    llamada.subscribe({
      next: (res) =>
        this.pub.set({ ...p, meGusta: res.meGusta, cantidadMeGusta: res.cantidadMeGusta }),
      error: (e) => this.aviso(e.error?.message ?? 'No se pudo actualizar el me gusta'),
    });
  }

  eliminar() {
    this.servicio.eliminar(this.pub()._id).subscribe({
      next: () => {
        this.aviso('Publicación eliminada');
        this.router.navigate(['/publicaciones']);
      },
      error: (e) => this.aviso(e.error?.message ?? 'No se pudo eliminar'),
    });
  }

  private aviso(texto: string) {
    this.snack.open(texto, 'Cerrar', { duration: 4000 });
  }
}