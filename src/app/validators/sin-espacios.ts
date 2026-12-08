import { AbstractControl, ValidationErrors } from '@angular/forms';

// Rechaza un texto que tiene contenido pero es solo espacios en blanco
export function noVacio(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  return typeof valor === 'string' && valor.length > 0 && valor.trim().length === 0 ? { vacio: true } : null;
}

// Rechaza un texto que tiene espacios en cualquier parte (para nombre de usuario)
export function sinEspacios(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  return typeof valor === 'string' && /\s/.test(valor) ? { espacios: true } : null;
}
