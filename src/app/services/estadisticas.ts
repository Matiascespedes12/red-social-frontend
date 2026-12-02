import { API_URL } from '../config';
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

export interface Punto {
  etiqueta: string;
  cantidad: number;
}

@Injectable({ providedIn: 'root' })
export class EstadisticasService {
  private api = API_URL;

  constructor(private http: HttpClient) {}

  obtener(clave: string, desde?: string, hasta?: string) {
    let params = new HttpParams();
    if (desde) params = params.set('desde', desde);
    if (hasta) params = params.set('hasta', hasta);
    return this.http.get<Punto[]>(`${this.api}/estadisticas/${clave}`, { params });
  }
}
