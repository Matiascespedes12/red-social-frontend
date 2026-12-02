import { inject, Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Dialogo } from '../components/dialogo/dialogo';

@Injectable({ providedIn: 'root' })
export class DialogoService {
  private dialog = inject(MatDialog);

  avisar(mensaje: string, titulo = 'Aviso') {
    return this.dialog
      .open(Dialogo, { width: '380px', data: { titulo, mensaje, confirmar: false } })
      .afterClosed();
  }

  confirmar(mensaje: string, titulo = 'Confirmar') {
    return this.dialog
      .open(Dialogo, { width: '380px', data: { titulo, mensaje, confirmar: true } })
      .afterClosed();
  }
}
