import { Directive, ElementRef, HostListener, inject } from '@angular/core';

@Directive({ selector: '[appCapitalizar]', standalone: true })
export class CapitalizarDirective {
  private el = inject<ElementRef<HTMLInputElement>>(ElementRef);

  @HostListener('blur') alSalir() {
    const campo = this.el.nativeElement;
    const valor = campo.value;
    if (!valor) return;
    const nuevo = valor.charAt(0).toUpperCase() + valor.slice(1);
    if (nuevo !== valor) {
      campo.value = nuevo;
      campo.dispatchEvent(new Event('input'));
    }
  }
}
