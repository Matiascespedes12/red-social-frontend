import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth';
import { PublicacionesService } from '../../services/publicaciones';
import { UsuariosService } from '../../services/usuarios';
import { PublicacionCard } from '../../components/publicacion-card/publicacion-card';
import { TiempoRelativoPipe } from '../../pipes/tiempo-relativo';

@Component({
  selector: 'app-mi-perfil',
  imports: [
    DatePipe,
    RouterLink,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSnackBarModule,
    PublicacionCard,
    TiempoRelativoPipe,
  ],
  template: `
    <div class="contenedor">
      <mat-card class="perfil">
        <div class="cabecera">
          @if (foto()) {
            <img class="foto" [src]="foto()" alt="Foto de perfil" />
          } @else {
            <div class="foto sin-foto">{{ usuario()?.nombre?.[0] }}</div>
          }
          <div class="titulo">
            <h2>{{ usuario()?.nombre }} {{ usuario()?.apellido }}</h2>
            <p class="alias">@{{ usuario()?.nombreUsuario }} · {{ usuario()?.perfil }}</p>
          </div>
          @if (!editando()) {
            <button mat-stroked-button type="button" (click)="abrirEdicion()">Editar perfil</button>
          }
        </div>

        @if (editando()) {
          <form class="formulario" [formGroup]="form" (ngSubmit)="guardar()">
            <mat-form-field appearance="outline">
              <mat-label>Nombre</mat-label>
              <input matInput formControlName="nombre" />
              @if (form.controls.nombre.hasError('required')) {
                <mat-error>El nombre es obligatorio</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Apellido</mat-label>
              <input matInput formControlName="apellido" />
              @if (form.controls.apellido.hasError('required')) {
                <mat-error>El apellido es obligatorio</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Fecha de nacimiento</mat-label>
              <input matInput type="date" formControlName="fechaNacimiento" />
              @if (form.controls.fechaNacimiento.hasError('required')) {
                <mat-error>La fecha es obligatoria</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Descripción</mat-label>
              <textarea matInput rows="3" formControlName="descripcion"></textarea>
            </mat-form-field>

            <label class="archivo">
              Nueva foto de perfil (opcional)
              <input type="file" accept="image/*" (change)="elegirFoto($event)" />
            </label>

            <div class="botones">
              <button mat-flat-button type="submit" [disabled]="form.invalid || guardando()">
                Guardar cambios
              </button>
              <button mat-button type="button" (click)="cancelar()">Cancelar</button>
            </div>
          </form>
        } @else {
          <mat-card-content>
            <p><strong>Correo:</strong> {{ usuario()?.correo }}</p>
            <p><strong>Fecha de nacimiento:</strong> {{ usuario()?.fechaNacimiento | date: 'dd/MM/yyyy' }}</p>
            @if (usuario()?.descripcion) {
              <p><strong>Descripción:</strong> {{ usuario()?.descripcion }}</p>
            }
          </mat-card-content>
        }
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
    .titulo { flex: 1; }
    .foto { width: 88px; height: 88px; border-radius: 50%; object-fit: cover; }
    .sin-foto { display: flex; align-items: center; justify-content: center; background: #0b5ec2; color: #fff; font-size: 36px; }
    h2 { margin: 0; }
    .alias { margin: 4px 0 0; opacity: 0.7; }
    .formulario { display: flex; flex-direction: column; gap: 4px; margin-top: 16px; }
    .archivo { display: flex; flex-direction: column; gap: 6px; font-size: 14px; margin-bottom: 12px; }
    .botones { display: flex; gap: 8px; }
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
  private usuarios = inject(UsuariosService);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  usuario = signal<any>(this.auth.usuario);
  foto = signal<string | null>(this.servicio.urlImagen(this.auth.usuario?.imagenPerfil));
  items = signal<any[]>([]);
  comentarios = signal<Record<string, { items: any[]; total: number }>>({});
  editando = signal(false);
  guardando = signal(false);
  private archivo: File | null = null;

  form = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    apellido: ['', Validators.required],
    fechaNacimiento: ['', Validators.required],
    descripcion: [''],
  });

  ngOnInit() {
    this.cargar();
  }

  abrirEdicion() {
    const u = this.usuario();
    this.form.setValue({
      nombre: u.nombre ?? '',
      apellido: u.apellido ?? '',
      fechaNacimiento: u.fechaNacimiento ? String(u.fechaNacimiento).slice(0, 10) : '',
      descripcion: u.descripcion ?? '',
    });
    this.archivo = null;
    this.editando.set(true);
  }

  cancelar() {
    this.editando.set(false);
  }

  elegirFoto(evento: Event) {
    const input = evento.target as HTMLInputElement;
    this.archivo = input.files?.[0] ?? null;
  }

  guardar() {
    if (this.form.invalid) return;
    const valores = this.form.getRawValue();
    const datos = new FormData();
    datos.append('nombre', valores.nombre);
    datos.append('apellido', valores.apellido);
    datos.append('fechaNacimiento', valores.fechaNacimiento);
    datos.append('descripcion', valores.descripcion);
    if (this.archivo) datos.append('imagen', this.archivo);

    this.guardando.set(true);
    this.usuarios.editarPerfil(datos).subscribe({
      next: (res) => {
        this.auth.actualizarUsuarioLocal(res);
        this.usuario.set(this.auth.usuario);
        this.foto.set(this.servicio.urlImagen(this.auth.usuario?.imagenPerfil));
        this.guardando.set(false);
        this.editando.set(false);
        this.aviso('Perfil actualizado');
      },
      error: (e) => {
        this.guardando.set(false);
        this.aviso(e.error?.message ?? 'No se pudo actualizar el perfil');
      },
    });
  }

  cargar() {
    this.servicio.listar('fecha', 0, 3, this.usuario()._id).subscribe({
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
    const leGusta = (pub.meGusta ?? []).some((m: any) => m.usuario === this.usuario()._id);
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
