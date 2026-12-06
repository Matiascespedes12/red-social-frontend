import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../services/auth';
import { PublicacionesService } from '../../services/publicaciones';
import { DialogoService } from '../../services/dialogo';
import { PublicacionCard } from '../../components/publicacion-card/publicacion-card';

const POR_PAGINA = 10;

@Component({
  selector: 'app-guardados',
  imports: [MatButtonModule, PublicacionCard],
  template: `
    <div class="contenedor">
      <h2>Mis guardados</h2>
      @for (pub of items(); track pub._id) {
        <app-publicacion-card
          [publicacion]="pub"
          (alternarMeGusta)="alternarMeGusta($event)"
          (eliminar)="eliminar($event)"
          (guardadoCambio)="guardadoCambio($event)"
        />
      } @empty {
        <p class="vacio">Todavía no guardaste ninguna publicación.</p>
      }
      @if (items().length < total()) {
        <button mat-stroked-button type="button" (click)="cargar()">Cargar más</button>
      }
    </div>
  `,
  styles: `
    .contenedor { max-width: 680px; margin: 24px auto; padding: 0 16px 40px; }
    .vacio { opacity: 0.7; }
  `,
})
export class Guardados implements OnInit {
  private auth = inject(AuthService);
  private servicio = inject(PublicacionesService);
  private dialogo = inject(DialogoService);

  items = signal<any[]>([]);
  total = signal(0);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.servicio.listarGuardadas(this.items().length, POR_PAGINA).subscribe({
      next: (res) => {
        this.items.update((lista) => [...lista, ...res.items]);
        this.total.set(res.total);
      },
      error: (e) => this.dialogo.avisar(e.error?.message ?? 'No se pudieron cargar los guardados'),
    });
  }

  guardadoCambio(evento: { id: string; guardada: boolean }) {
    if (evento.guardada) return;
    this.items.update((lista) => lista.filter((p) => p._id !== evento.id));
    this.total.update((n) => n - 1);
  }

  alternarMeGusta(pub: any) {
    const miId = this.auth.usuario._id;
    const leGusta = (pub.meGusta ?? []).some((m: any) => m.usuario === miId);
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
      error: (e) => this.dialogo.avisar(e.error?.message ?? 'No se pudo actualizar el me gusta'),
    });
  }

  eliminar(pub: any) {
    this.servicio.eliminar(pub._id).subscribe({
      next: () => {
        this.items.update((lista) => lista.filter((p) => p._id !== pub._id));
        this.total.update((n) => n - 1);
        this.dialogo.avisar('Publicación eliminada');
      },
      error: (e) => this.dialogo.avisar(e.error?.message ?? 'No se pudo eliminar'),
    });
  }
}
