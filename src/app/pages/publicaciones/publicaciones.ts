import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DialogoService } from '../../services/dialogo';
import { AuthService } from '../../services/auth';
import { PublicacionesService } from '../../services/publicaciones';
import { PublicacionCard } from '../../components/publicacion-card/publicacion-card';
import { AutoFocusDirective } from '../../directives/auto-focus';
import { CapitalizarDirective } from '../../directives/capitalizar';

@Component({
  selector: 'app-publicaciones',
  imports: [
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatProgressSpinnerModule,
    PublicacionCard,
    AutoFocusDirective,
    CapitalizarDirective,
  ],
  template: `
    <div class="contenedor">
      <mat-card class="nueva">
        <mat-card-header><mat-card-title>Nueva publicación</mat-card-title></mat-card-header>
        <mat-card-content>
          <input appAutoFocus appCapitalizar class="campo" placeholder="Título" [(ngModel)]="titulo" />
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
          <select [(ngModel)]="orden" (change)="reiniciar()">
            <option value="fecha">Más recientes</option>
            <option value="meGusta">Más me gusta</option>
            <option value="guardados">Más guardadas</option>
            <option value="compartidos">Más compartidas</option>
          </select>
        </label>
      </div>

      @for (pub of items(); track pub._id) {
        <app-publicacion-card
          [publicacion]="pub"
          (alternarMeGusta)="alternarMeGusta($event)"
          (eliminar)="eliminar($event)"
        />
      }

      <div #centinela class="centinela">
        @if (cargando()) {
          <mat-spinner diameter="32"></mat-spinner>
        } @else if (items().length === 0) {
          <p class="aviso">Todavía no hay publicaciones.</p>
        } @else if (!hayMas()) {
          <p class="aviso">No hay más publicaciones.</p>
        }
      </div>
    </div>
  `,
  styles: `
    .contenedor { max-width: 680px; margin: 24px auto; padding: 0 16px; }
    .nueva { margin-bottom: 24px; }
    .campo { display: block; width: 100%; box-sizing: border-box; margin: 8px 0; padding: 10px; font: inherit; }
    .barra { margin-bottom: 16px; }
    .centinela { min-height: 60px; display: flex; align-items: center; justify-content: center; margin-bottom: 40px; }
    .aviso { opacity: 0.7; }
  `,
})
export class Publicaciones implements OnInit, AfterViewInit, OnDestroy {
  private servicio = inject(PublicacionesService);
  private auth = inject(AuthService);
  private dialogo = inject(DialogoService);

  @ViewChild('centinela', { static: true }) centinela!: ElementRef<HTMLElement>;
  private observer?: IntersectionObserver;
  private generacion = 0;

  items = signal<any[]>([]);
  total = signal(0);
  cargando = signal(false);
  limite = 5;
  orden = 'fecha';

  titulo = '';
  mensaje = '';
  archivo: File | null = null;

  hayMas() {
    return this.items().length < this.total();
  }

  ngOnInit() {
    this.cargarMas();
  }

  ngAfterViewInit() {
    this.observer = new IntersectionObserver(
      (entradas) => {
        if (entradas[0].isIntersecting) this.cargarMas();
      },
      { rootMargin: '200px' },
    );
    this.observer.observe(this.centinela.nativeElement);
  }

  ngOnDestroy() {
    this.observer?.disconnect();
  }

  private revisar() {
    setTimeout(() => {
      const el = this.centinela?.nativeElement;
      if (!el || !this.observer) return;
      this.observer.unobserve(el);
      this.observer.observe(el);
    });
  }

  cargarMas() {
    if (this.cargando()) return;
    if (this.items().length > 0 && !this.hayMas()) return;
    const gen = this.generacion;
    this.cargando.set(true);
    this.servicio.listar(this.orden, this.items().length, this.limite).subscribe({
      next: (res) => {
        if (gen !== this.generacion) return;
        this.items.update((lista) => [...lista, ...res.items]);
        this.total.set(res.total);
        this.cargando.set(false);
        if (this.hayMas()) this.revisar();
      },
      error: (e) => {
        if (gen !== this.generacion) return;
        this.cargando.set(false);
        this.aviso(e.error?.message ?? 'No se pudieron cargar las publicaciones');
      },
    });
  }

  reiniciar() {
    this.generacion++;
    this.cargando.set(false);
    this.items.set([]);
    this.total.set(0);
    this.cargarMas();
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
        this.reiniciar();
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
        this.items.update((lista) => lista.filter((p) => p._id !== pub._id));
        this.total.update((t) => t - 1);
        this.aviso('Publicación eliminada');
        if (this.hayMas()) this.revisar();
      },
      error: (e) => this.aviso(e.error?.message ?? 'No se pudo eliminar'),
    });
  }

  private aviso(texto: string) {
    this.dialogo.avisar(texto);
  }
}
