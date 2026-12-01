import { Component } from '@angular/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-sesion-dialog',
  imports: [MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Tu sesión está por vencer</h2>
    <mat-dialog-content>
      Quedan 5 minutos de sesión. ¿Querés extenderla?
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [mat-dialog-close]="false">No, gracias</button>
      <button mat-flat-button [mat-dialog-close]="true">Extender sesión</button>
    </mat-dialog-actions>
  `,
})
export class SesionDialog {}
