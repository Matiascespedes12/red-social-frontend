import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { noVacio } from '../../validators/sin-espacios';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { AuthService } from '../../services/auth';
import { MensajeDialog } from '../../components/mensaje-dialog/mensaje-dialog';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  form;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private dialog: MatDialog,
  ) {
    this.form = this.fb.group({
      usuario: ['', [Validators.required, noVacio]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/)]],
    });
  }

  ingresar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { usuario, password } = this.form.value;
    this.auth.login(usuario!, password!).subscribe({
      next: (user) => {
        localStorage.setItem('usuario', JSON.stringify(user));
        this.router.navigate(['/publicaciones']);
      },
      error: (err) => {
        const mensaje = err.error?.message ?? 'No se pudo conectar con el servidor';
        this.dialog.open(MensajeDialog, { data: { titulo: 'Error al ingresar', mensaje } });
      },
    });
  }
}