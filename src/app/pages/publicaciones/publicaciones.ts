import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth';
import { PublicacionesService } from '../../services/publicaciones';
import { PublicacionCard } from '../../components/publicacion-card/publicacion-card';

@Component({
  selector: 'app-publicaciones',
  imports: [FormsModule, MatButtonModule, MatCardModule, MatSnackBarModule, PublicacionCard],
  template: `
    <div class="contenedor">
      <mat-card class="nueva">
        <mat-card-header><mat-card-title>Nueva publicación</mat-card-title></mat-card-header>
        <mat-card-content>
          <input class="campo" placeholder="Título" [(ngModel)]="titulo" />
          <textarea class="campo" rows="3" placeholder="Mensaje" [(ngModel)]="mensaje"></textarea>
          <input type="file" accept="image/*" (change)="elegirArchivo($event)" />
        </mat-card-content>
        <mat-card-actions>
          <button mat-flat-button (click)="crear()">Publicar</button>
        </mat-card-actions>
      </mat-card>

      <div class="barra">
        <label>
          Ordenar por:
          <select [(ngModel)]="orden" (change)="cambiarOrden()">
            <option value="fecha">Más recientes</option>
            <option value="meGusta">Más me gusta</option>
          </select>
        </label>
      </div>

      @for (pub of items(); track pub._id) {
        <app-publicacion-card
          [publicacion]="pub"
          (alternarMeGusta)="alternarMeGusta($event)"
          (eliminar)="eliminar($event)"
        />
      } @empty {
        <p class="vacio">Todavía no hay publicaciones.</p>
      }

      <div class="paginacion">
        <button mat-button [disabled]="pagina() === 0" (click)="irA(pagina() - 1)">Anterior</button>
        <span>Página {{ pagina() + 1 }} de {{ totalPaginas() }}</span>
        <button mat-button [disabled]="pagina() + 1 >= totalPaginas()" (click)="irA(pagina() + 1)">Siguiente</button>
      </div>
    </div>
  `,
  styles: `
    .contenedor { max-width: 680px; margin: 24px auto; padding: 0 16px; }
    .nueva { margin-bottom: 24px; }
    .campo { display: block; width: 100%; box-sizing: border-box; margin: 8px 0; padding: 10px; font: inherit; }
    .barra { margin-bottom: 16px; }
    .paginacion { display: flex; justify-content: center; align-items: center; gap: 16px; margin: 16px 0 40px; }
    .vacio { text-align: center; opacity: 0.7; }
  `,
})
export class Publicaciones implements OnInit {
  private servicio = inject(PublicacionesService);
  private auth = inject(AuthService);
  private snack = inject(MatSnackBar);

  items = signal<any[]>([]);
  total = signal(0);
  pagina = signal(0);
  limite = 5;
  orden = 'fecha';

  titulo = '';
  mensaje = '';
  archivo: File | null = null;

  totalPaginas() {
    return Math.max(1, Math.ceil(this.total() / this.limite));
  }

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.servicio.listar(this.orden, this.pagina() * this.limite, this.limite).subscribe({
      next: (res) => {
        this.items.set(res.items);
        this.total.set(res.total);
      },
      error: (e) => this.aviso(e.error?.message ?? 'No se pudieron cargar las publicaciones'),
    });
  }

  irA(pagina: number) {
    this.pagina.set(pagina);
    this.cargar();
  }

  cambiarOrden() {
    this.irA(0);
  }

  elegirArchivo(evento: Event) {
    this.archivo = (evento.target as HTMLInputElement).files?.[0] ?? null;
  }

  crear() {
    if (!this.titulo.trim() || !this.mensaje.trim()) {
      this.aviso('El título y el mensaje son obligatorios');
      return;
    }
    const datos = new FormData();
    datos.append('titulo', this.titulo);
    datos.append('mensaje', this.mensaje);
    if (this.archivo) datos.append('imagen', this.archivo);

    this.servicio.crear(datos).subscribe({
      next: () => {
        this.titulo = '';
        this.mensaje = '';
        this.archivo = null;
        this.aviso('Publicación creada');
        this.irA(0);
      },
      error: (e) => this.aviso(e.error?.message ?? 'No se pudo crear la publicación'),
    });
  }

  alternarMeGusta(pub: any) {
    const leGusta = (pub.meGusta ?? []).some((m: any) => m.usuario === this.auth.usuario?._id);
    const llamada = leGusta
      ? this.servicio.quitarMeGusta(pub._id)
      : this.servicio.darMeGusta(pub._id);

    llamada.subscribe({
      next: (res) => {
        this.items.update((lista) =>
          lista.map((p) =>
            p._id === pub._id
              ? { ...p, meGusta: res.meGusta, cantidadMeGusta: res.cantidadMeGusta }
              : p,
          ),
        );
      },
      error: (e) => this.aviso(e.error?.message ?? 'No se pudo actualizar el me gusta'),
    });
  }

  eliminar(pub: any) {
    this.servicio.eliminar(pub._id).subscribe({
      next: () => {
        this.aviso('Publicación eliminada');
        const quedaVacia = this.items().length === 1 && this.pagina() > 0;
        this.irA(quedaVacia ? this.pagina() - 1 : this.pagina());
      },
      error: (e) => this.aviso(e.error?.message ?? 'No se pudo eliminar'),
    });
  }

  private aviso(texto: string) {
    this.snack.open(texto, 'Cerrar', { duration: 4000 });
  }
}