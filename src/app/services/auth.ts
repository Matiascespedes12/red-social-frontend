import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  registro(formData: FormData) {
    return this.http.post(`${this.api}/auth/registro`, formData);
  }

  login(usuario: string, password: string) {
    return this.http.post(`${this.api}/auth/login`, { usuario, password });
  }
}