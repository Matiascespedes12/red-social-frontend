import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

export interface DatosDialogo {
  titulo: string;
  mensaje: string;
  confirmar: boolean;
}

@Component({
  selector: 'app-dialogo',
  imports: [MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ datos.titulo }}</h2>
    <mat-dialog-content>{{ datos.mensaje }}</mat-dialog-content>
    <mat-dialog-actions align="end">
      @if (datos.confirmar) {
        <button mat-button [mat-dialog-close]="false">Cancelar</button>
        <button mat-flat-button [mat-dialog-close]="true">Aceptar</button>
      } @else {
        <button mat-flat-button [mat-dialog-close]="true">Aceptar</button>
      }
    </mat-dialog-actions>
  `,
})
export class Dialogo {
  datos = inject<DatosDialogo>(MAT_DIALOG_DATA);
}
