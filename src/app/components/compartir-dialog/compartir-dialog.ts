import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { UsuariosService } from '../../services/usuarios';

@Component({
  selector: 'app-compartir-dialog',
  imports: [FormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>Compartir con...</h2>
    <mat-dialog-content>
      <mat-form-field appearance="outline" class="ancho">
        <mat-label>Buscar usuario</mat-label>
        <input matInput [ngModel]="texto()" (ngModelChange)="buscar($event)" />
      </mat-form-field>
      <div class="lista">
        @for (u of usuarios(); track u._id) {
          <button mat-button class="usuario" type="button" (click)="elegir(u)">
            {{ u.nombreUsuario }} · {{ u.nombre }} {{ u.apellido }}
          </button>
        } @empty {
          <p class="vacio">No se encontraron usuarios.</p>
        }
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" (click)="cancelar()">Cancelar</button>
    </mat-dialog-actions>
  `,
  styles: `
    .ancho { width: 100%; }
    .lista { display: flex; flex-direction: column; max-height: 260px; overflow-y: auto; }
    .usuario { justify-content: flex-start; text-align: left; }
    .vacio { opacity: 0.7; }
  `,
})
export class CompartirDialog implements OnInit {
  private usuariosService = inject(UsuariosService);
  private ref = inject(MatDialogRef<CompartirDialog>);

  usuarios = signal<any[]>([]);
  texto = signal('');

  ngOnInit() {
    this.cargar();
  }

  buscar(valor: string) {
    this.texto.set(valor);
    this.cargar();
  }

  private cargar() {
    this.usuariosService.paraCompartir(this.texto()).subscribe({
      next: (lista) => this.usuarios.set(lista),
      error: () => this.usuarios.set([]),
    });
  }

  elegir(usuario: any) {
    this.ref.close(usuario);
  }

  cancelar() {
    this.ref.close();
  }
}
