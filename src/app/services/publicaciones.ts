import { API_URL } from '../config';
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class PublicacionesService {
  private api = API_URL;

  constructor(private http: HttpClient) {}

  listar(orden: string, offset: number, limit: number, usuario?: string) {
    let params = new HttpParams()
      .set('orden', orden)
      .set('offset', offset)
      .set('limit', limit);
    if (usuario) params = params.set('usuario', usuario);
    return this.http.get<{ items: any[]; total: number }>(`${this.api}/publicaciones`, { params });
  }

  obtener(id: string) {
    return this.http.get<any>(`${this.api}/publicaciones/${id}`);
  }

  crear(formData: FormData) {
    return this.http.post<any>(`${this.api}/publicaciones`, formData);
  }

  darMeGusta(id: string) {
    return this.http.post<any>(`${this.api}/publicaciones/${id}/me-gusta`, {});
  }

  quitarMeGusta(id: string) {
    return this.http.delete<any>(`${this.api}/publicaciones/${id}/me-gusta`);
  }

  eliminar(id: string) {
    return this.http.delete<any>(`${this.api}/publicaciones/${id}`);
  }

  listarComentarios(id: string, offset: number, limit: number) {
    const params = new HttpParams().set('offset', offset).set('limit', limit);
    return this.http.get<{ items: any[]; total: number }>(
      `${this.api}/publicaciones/${id}/comentarios`,
      { params },
    );
  }

  crearComentario(id: string, mensaje: string) {
    return this.http.post<any>(`${this.api}/publicaciones/${id}/comentarios`, { mensaje });
  }

  modificarComentario(comentarioId: string, mensaje: string) {
    return this.http.put<any>(`${this.api}/publicaciones/comentarios/${comentarioId}`, { mensaje });
  }

  guardar(id: string) {
    return this.http.post<any>(`${this.api}/publicaciones/${id}/guardar`, {});
  }

  quitarGuardado(id: string) {
    return this.http.post<any>(`${this.api}/publicaciones/${id}/quitar-guardado`, {});
  }

  compartir(id: string, usuarioId: string) {
    return this.http.post<any>(`${this.api}/publicaciones/${id}/compartir`, { usuarioId });
  }

  listarGuardadas(offset: number, limit: number) {
    const params = new HttpParams().set('offset', offset).set('limit', limit);
    return this.http.get<{ items: any[]; total: number }>(`${this.api}/publicaciones/guardadas`, { params });
  }

  listarCompartidas(offset: number, limit: number) {
    const params = new HttpParams().set('offset', offset).set('limit', limit);
    return this.http.get<{ items: any[]; total: number }>(`${this.api}/publicaciones/compartidas`, { params });
  }

  urlImagen(ruta?: string) {
    return ruta ? (ruta.startsWith('http') ? ruta : `${this.api}${ruta}`) : '';
  }
}
