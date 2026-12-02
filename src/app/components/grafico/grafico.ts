import { Component, ElementRef, OnDestroy, effect, input, viewChild } from '@angular/core';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

const COLORES = ['#0b5ec2', '#e8590c', '#2f9e44', '#9c36b5', '#f08c00', '#0c8599', '#c2255c', '#5c7cfa'];

@Component({
  selector: 'app-grafico',
  template: `
    <div class="caja">
      <canvas #lienzo></canvas>
      @if (datos().length === 0) {
        <p class="vacio">Sin datos en este período</p>
      }
    </div>
  `,
  styles: `
    .caja { position: relative; height: 280px; }
    .vacio { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; margin: 0; opacity: 0.6; }
  `,
})
export class Grafico implements OnDestroy {
  tipo = input.required<'pie' | 'bar' | 'line'>();
  datos = input.required<{ etiqueta: string; cantidad: number }[]>();
  horizontal = input(false);

  private lienzo = viewChild<ElementRef<HTMLCanvasElement>>('lienzo');
  private grafico?: Chart;

  constructor() {
    effect(() => {
      const el = this.lienzo();
      const tipo = this.tipo();
      const datos = this.datos();
      const horizontal = this.horizontal();
      if (!el) return;

      this.grafico?.destroy();
      const esTorta = tipo === 'pie';
      const eje = horizontal ? 'x' : 'y';

      const config: any = {
        type: tipo,
        data: {
          labels: datos.map((d) => d.etiqueta),
          datasets: [
            {
              label: 'Cantidad',
              data: datos.map((d) => d.cantidad),
              backgroundColor:
                tipo === 'line' ? COLORES[0] : datos.map((_, i) => COLORES[i % COLORES.length]),
              borderColor: tipo === 'line' ? COLORES[0] : undefined,
              tension: 0.3,
              fill: false,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          indexAxis: horizontal ? 'y' : 'x',
          plugins: { legend: { display: esTorta } },
          scales: esTorta ? {} : { [eje]: { beginAtZero: true, ticks: { precision: 0 } } },
        },
      };
      this.grafico = new Chart(el.nativeElement, config);
    });
  }

  ngOnDestroy() {
    this.grafico?.destroy();
  }
}
