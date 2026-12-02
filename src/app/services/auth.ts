import { API_URL } from '../config';
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = API_URL;

  sesionActiva = signal(!!localStorage.getItem('token'));

  constructor(private http: HttpClient) {}

  registro(formData: FormData) {
    return this.http
      .post<any>(`${this.api}/auth/registro`, formData)
      .pipe(tap((res) => this.guardarSesion(res)));
  }

  login(usuario: string, password: string) {
    return this.http
      .post<any>(`${this.api}/auth/login`, { usuario, password })
      .pipe(tap((res) => this.guardarSesion(res)));
  }

  autorizar() {
    return this.http.post<any>(`${this.api}/auth/autorizar`, {}).pipe(
      tap((usuario) => localStorage.setItem('usuario', JSON.stringify(usuario))),
    );
  }

  refrescar() {
    return this.http.post<{ token: string }>(`${this.api}/auth/refrescar`, {}).pipe(
      tap((res) => localStorage.setItem('token', res.token)),
    );
  }

  private guardarSesion(res: any) {
    if (!res?.token) return;
    const { token, ...usuario } = res;
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(usuario));
    this.sesionActiva.set(true);
  }

  actualizarUsuarioLocal(datos: any) {
    const actual = this.usuario ?? {};
    localStorage.setItem('usuario', JSON.stringify({ ...actual, ...datos }));
  }

  get token(): string | null {
    return localStorage.getItem('token');
  }

  get usuario(): any {
    const u = localStorage.getItem('usuario');
    return u ? JSON.parse(u) : null;
  }

  get estaLogueado(): boolean {
    return !!this.token;
  }

  get esAdmin(): boolean {
    return this.usuario?.perfil === 'administrador';
  }

  cerrarSesion() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    this.sesionActiva.set(false);
  }
}
