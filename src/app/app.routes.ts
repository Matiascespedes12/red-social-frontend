import { Routes } from '@angular/router';
import { Cargando } from './pages/cargando/cargando';
import { Login } from './pages/login/login';
import { Registro } from './pages/registro/registro';
import { Publicaciones } from './pages/publicaciones/publicaciones';
import { PublicacionDetalle } from './pages/publicacion/publicacion';
import { MiPerfil } from './pages/mi-perfil/mi-perfil';
import { PerfilUsuario } from './pages/perfil-usuario/perfil-usuario';
import { Admin } from './pages/admin/admin';
import { Estadisticas } from './pages/estadisticas/estadisticas';
import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';

export const routes: Routes = [
  { path: '', component: Cargando, pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'registro', component: Registro },
  { path: 'publicaciones', component: Publicaciones, canActivate: [authGuard] },
  { path: 'publicaciones/:id', component: PublicacionDetalle, canActivate: [authGuard] },
  { path: 'mi-perfil', component: MiPerfil, canActivate: [authGuard] },
  { path: 'perfil/:id', component: PerfilUsuario, canActivate: [authGuard] },
  { path: 'dashboard/usuarios', component: Admin, canActivate: [authGuard, adminGuard] },
  { path: 'dashboard/estadisticas', component: Estadisticas, canActivate: [authGuard, adminGuard] },
  { path: '**', redirectTo: '' },
];
