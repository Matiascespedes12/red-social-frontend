import { Directive, ElementRef, HostListener, inject, input } from '@angular/core';

@Directive({ selector: '[appResaltar]', standalone: true })
export class ResaltarDirective {
  private el = inject<ElementRef<HTMLElement>>(ElementRef);
  color = input('', { alias: 'appResaltar' });

  @HostListener('mouseenter') alEntrar() {
    this.el.nativeElement.style.backgroundColor = this.color() || '#eef3ff';
  }

  @HostListener('mouseleave') alSalir() {
    this.el.nativeElement.style.backgroundColor = '';
  }
}
