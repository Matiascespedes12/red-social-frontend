import { API_URL } from '../config';
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  private api = API_URL;

  constructor(private http: HttpClient) {}

  listar(offset: number, limit: number) {
    const params = new HttpParams().set('offset', offset).set('limit', limit);
    return this.http.get<{ items: any[]; total: number }>(`${this.api}/users`, { params });
  }

  crear(formData: FormData) {
    return this.http.post<any>(`${this.api}/users`, formData);
  }

  baja(id: string) {
    return this.http.delete<any>(`${this.api}/users/${id}`);
  }

  alta(id: string) {
    return this.http.post<any>(`${this.api}/users/${id}/alta`, {});
  }

  perfil(id: string) {
    return this.http.get<any>(`${this.api}/perfil/${id}`);
  }

  paraCompartir(buscar?: string) {
    let params = new HttpParams();
    if (buscar?.trim()) params = params.set('buscar', buscar.trim());
    return this.http.get<any[]>(`${this.api}/perfil`, { params });
  }

  editarPerfil(formData: FormData) {
    return this.http.patch<any>(`${this.api}/perfil/me`, formData);
  }
}
