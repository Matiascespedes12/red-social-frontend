import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth';
import { UsuariosService } from '../../services/usuarios';

@Component({
  selector: 'app-admin',
  imports: [FormsModule, MatButtonModule, MatCardModule, MatSnackBarModule],
  template: `
    <div class="contenedor">
      <h2>Panel de administración</h2>

      <mat-card class="bloque">
        <mat-card-header><mat-card-title>Nuevo usuario</mat-card-title></mat-card-header>
        <mat-card-content>
          <div class="fila">
            <input class="campo" placeholder="Nombre" [(ngModel)]="nuevo.nombre" />
            <input class="campo" placeholder="Apellido" [(ngModel)]="nuevo.apellido" />
          </div>
          <div class="fila">
            <input class="campo" type="email" placeholder="Correo" [(ngModel)]="nuevo.correo" />
            <input class="campo" placeholder="Nombre de usuario" [(ngModel)]="nuevo.nombreUsuario" />
          </div>
          <div class="fila">
            <input class="campo" type="date" [(ngModel)]="nuevo.fechaNacimiento" />
            <div style="display:flex;gap:16px;align-items:center;margin:8px 0;width:100%;">
              <label><input type="radio" name="perfil" value="usuario" [(ngModel)]="nuevo.perfil" /> Usuario</label>
              <label><input type="radio" name="perfil" value="administrador" [(ngModel)]="nuevo.perfil" /> Administrador</label>
            </div>
          </div>
          <div class="fila">
            <input class="campo" type="password" placeholder="Contraseña" [(ngModel)]="nuevo.password" />
            <input class="campo" type="password" placeholder="Repetir contraseña" [(ngModel)]="nuevo.repetirPassword" />
          </div>
          <input class="campo" placeholder="Descripción (opcional)" [(ngModel)]="nuevo.descripcion" />
          <input type="file" accept="image/*" (change)="elegirArchivo($event)" />
        </mat-card-content>
        <mat-card-actions>
          <button mat-flat-button (click)="crear()">Crear usuario</button>
        </mat-card-actions>
      </mat-card>

      <mat-card class="bloque">
        <mat-card-header><mat-card-title>Usuarios ({{ total() }})</mat-card-title></mat-card-header>
        <mat-card-content>
          <table class="tabla">
            <thead>
              <tr><th>Usuario</th><th>Nombre</th><th>Correo</th><th>Perfil</th><th>Estado</th><th></th></tr>
            </thead>
            <tbody>
              @for (u of usuarios(); track u._id) {
                <tr>
                  <td>{{ u.nombreUsuario }}</td>
                  <td>{{ u.nombre }} {{ u.apellido }}</td>
                  <td>{{ u.correo }}</td>
                  <td>{{ u.perfil }}</td>
                  <td>{{ u.activo ? 'Activo' : 'Deshabilitado' }}</td>
                  <td>
                    @if (u._id !== auth.usuario?._id) {
                      <button mat-button (click)="cambiarEstado(u)">
                        {{ u.activo ? 'Deshabilitar' : 'Habilitar' }}
                      </button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
          <div class="paginacion">
            <button mat-button [disabled]="pagina() === 0" (click)="irA(pagina() - 1)">Anterior</button>
            <span>Página {{ pagina() + 1 }} de {{ totalPaginas() }}</span>
            <button mat-button [disabled]="pagina() + 1 >= totalPaginas()" (click)="irA(pagina() + 1)">Siguiente</button>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: `
    .contenedor { max-width: 920px; margin: 24px auto; padding: 0 16px 40px; }
    .bloque { margin-bottom: 24px; padding-bottom: 8px; }
    .fila { display: flex; gap: 12px; }
    .campo { display: block; width: 100%; box-sizing: border-box; margin: 8px 0; padding: 10px; font: inherit; }
    .tabla { width: 100%; border-collapse: collapse; margin-top: 8px; }
    .tabla th, .tabla td { text-align: left; padding: 8px; border-bottom: 1px solid #ddd; }
    .paginacion { display: flex; justify-content: center; align-items: center; gap: 16px; margin-top: 16px; }
  `,
})
export class Admin implements OnInit {
  auth = inject(AuthService);
  private servicio = inject(UsuariosService);
  private snack = inject(MatSnackBar);

  usuarios = signal<any[]>([]);
  total = signal(0);
  pagina = signal(0);
  limite = 5;

  archivo: File | null = null;
  nuevo: any = this.vacio();

  vacio() {
    return {
      nombre: '', apellido: '', correo: '', nombreUsuario: '', fechaNacimiento: '',
      password: '', repetirPassword: '', perfil: 'usuario', descripcion: '',
    };
  }

  totalPaginas() {
    return Math.max(1, Math.ceil(this.total() / this.limite));
  }

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.servicio.listar(this.pagina() * this.limite, this.limite).subscribe({
      next: (res) => {
        this.usuarios.set(res.items);
        this.total.set(res.total);
      },
      error: (e) => this.aviso(e.error?.message ?? 'No se pudieron cargar los usuarios'),
    });
  }

  irA(pagina: number) {
    this.pagina.set(pagina);
    this.cargar();
  }

  elegirArchivo(evento: Event) {
    this.archivo = (evento.target as HTMLInputElement).files?.[0] ?? null;
  }

  crear() {
    const n = this.nuevo;
    if (!n.nombre || !n.apellido || !n.correo || !n.nombreUsuario || !n.fechaNacimiento || !n.password) {
      this.aviso('Completá todos los campos obligatorios');
      return;
    }
    const datos = new FormData();
    Object.keys(n).forEach((k) => {
      if (n[k] !== '') datos.append(k, n[k]);
    });
    if (this.archivo) datos.append('imagen', this.archivo);

    this.servicio.crear(datos).subscribe({
      next: () => {
        this.nuevo = this.vacio();
        this.archivo = null;
        this.aviso('Usuario creado');
        this.irA(0);
      },
      error: (e) => {
        const msg = e.error?.message;
        this.aviso(Array.isArray(msg) ? msg.join('. ') : (msg ?? 'No se pudo crear el usuario'));
      },
    });
  }

  cambiarEstado(u: any) {
    const llamada = u.activo ? this.servicio.baja(u._id) : this.servicio.alta(u._id);
    llamada.subscribe({
      next: (actualizado) => {
        this.usuarios.update((lista) => lista.map((x) => (x._id === u._id ? actualizado : x)));
        this.aviso(actualizado.activo ? 'Usuario habilitado' : 'Usuario deshabilitado');
      },
      error: (e) => this.aviso(e.error?.message ?? 'No se pudo cambiar el estado'),
    });
  }

  private aviso(texto: string) {
    this.snack.open(texto, 'Cerrar', { duration: 4000 });
  }
}
