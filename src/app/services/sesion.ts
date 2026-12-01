import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AuthService } from './auth';
import { SesionDialog } from '../components/sesion-dialog/sesion-dialog';

const AVISO_MS = 10 * 60 * 1000;
const VENCE_MS = 15 * 60 * 1000;

@Injectable({ providedIn: 'root' })
export class SesionService {
  private auth = inject(AuthService);
  private dialog = inject(MatDialog);
  private router = inject(Router);

  private timerAviso: any;
  private timerVence: any;
  private dialogRef?: MatDialogRef<SesionDialog, boolean>;

  iniciar() {
    this.detener();
    this.timerAviso = setTimeout(() => this.preguntar(), AVISO_MS);
    this.timerVence = setTimeout(() => this.vencer(), VENCE_MS);
  }

  detener() {
    clearTimeout(this.timerAviso);
    clearTimeout(this.timerVence);
    this.dialogRef?.close();
    this.dialogRef = undefined;
  }

  private preguntar() {
    this.dialogRef = this.dialog.open(SesionDialog, { disableClose: true });
    this.dialogRef.afterClosed().subscribe((extender) => {
      if (!extender) return;
      this.auth.refrescar().subscribe({
        next: () => this.iniciar(),
        error: () => this.vencer(),
      });
    });
  }

  private vencer() {
    this.detener();
    this.auth.cerrarSesion();
    this.router.navigate(['/login']);
  }
}
