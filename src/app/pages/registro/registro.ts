import { Component } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { noVacio, sinEspacios } from '../../validators/sin-espacios';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { AuthService } from '../../services/auth';
import { MensajeDialog } from '../../components/mensaje-dialog/mensaje-dialog';

function passwordsIguales(control: AbstractControl): ValidationErrors | null {
  const p = control.get('password')?.value;
  const r = control.get('repetirPassword')?.value;
  return p === r ? null : { noCoinciden: true };
}

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './registro.html',
  styleUrl: './registro.scss',
})
export class Registro {
  form;
  imagen: File | null = null;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private dialog: MatDialog,
  ) {
    this.form = this.fb.group(
      {
        nombre: ['', [Validators.required, noVacio]],
        apellido: ['', [Validators.required, noVacio]],
        correo: ['', [Validators.required, Validators.email]],
        nombreUsuario: ['', [Validators.required, Validators.minLength(3), sinEspacios]],
        password: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/)]],
        repetirPassword: ['', Validators.required],
        fechaNacimiento: ['', Validators.required],
        descripcion: [''],
      },
      { validators: passwordsIguales },
    );
  }

  onFile(event: Event) {
    const input = event.target as HTMLInputElement;
    this.imagen = input.files?.[0] ?? null;
  }

  registrar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const fd = new FormData();
    Object.entries(this.form.value).forEach(([k, v]) => fd.append(k, (v as string) ?? ''));
    if (this.imagen) fd.append('imagen', this.imagen);

    this.auth.registro(fd).subscribe({
      next: (user) => {
        localStorage.setItem('usuario', JSON.stringify(user));
        this.dialog
          .open(MensajeDialog, { data: { titulo: '¡Registro exitoso!', mensaje: 'Tu cuenta fue creada correctamente.' } })
          .afterClosed()
          .subscribe(() => this.router.navigate(['/publicaciones']));
      },
      error: (err) => {
        const msg = Array.isArray(err.error?.message) ? err.error.message.join('. ') : err.error?.message;
        this.dialog.open(MensajeDialog, {
          data: { titulo: 'Error al registrarse', mensaje: msg ?? 'No se pudo conectar con el servidor' },
        });
      },
    });
  }
}