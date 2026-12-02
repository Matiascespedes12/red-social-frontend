import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'recortar', standalone: true })
export class RecortarPipe implements PipeTransform {
  transform(texto: string | null | undefined, maximo = 200): string {
    if (!texto) return '';
    if (texto.length <= maximo) return texto;
    return texto.slice(0, maximo).trimEnd() + '…';
  }
}
