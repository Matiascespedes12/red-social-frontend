import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-mensaje-dialog',
  imports: [MatDialogModule, MatButtonModule],
  templateUrl: './mensaje-dialog.html',
})
export class MensajeDialog {
  constructor(@Inject(MAT_DIALOG_DATA) public data: { titulo: string; mensaje: string }) {}
}