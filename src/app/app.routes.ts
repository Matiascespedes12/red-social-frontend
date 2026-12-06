import { Routes } from '@angular/router';
import { Cargando } from './pages/cargando/cargando';
import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';

export const routes: Routes = [
  { path: '', component: Cargando, pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  {
    path: 'registro',
    loadComponent: () => import('./pages/registro/registro').then((m) => m.Registro),
  },
  {
    path: 'publicaciones',
    loadComponent: () =>
      import('./pages/publicaciones/publicaciones').then((m) => m.Publicaciones),
    canActivate: [authGuard],
  },
  {
    path: 'publicaciones/:id',
    loadComponent: () =>
      import('./pages/publicacion/publicacion').then((m) => m.PublicacionDetalle),
    canActivate: [authGuard],
  },
  {
    path: 'mi-perfil',
    loadComponent: () => import('./pages/mi-perfil/mi-perfil').then((m) => m.MiPerfil),
    canActivate: [authGuard],
  },
  {
    path: 'perfil/:id',
    loadComponent: () =>
      import('./pages/perfil-usuario/perfil-usuario').then((m) => m.PerfilUsuario),
    canActivate: [authGuard],
  },
  {
    path: 'dashboard/usuarios',
    loadComponent: () => import('./pages/admin/admin').then((m) => m.Admin),
    canActivate: [authGuard, adminGuard],
  },
  {
    path: 'dashboard/estadisticas',
    loadComponent: () =>
      import('./pages/estadisticas/estadisticas').then((m) => m.Estadisticas),
    canActivate: [authGuard, adminGuard],
  },
  {
    path: 'guardados',
    loadComponent: () => import('./pages/guardados/guardados').then((m) => m.Guardados),
    canActivate: [authGuard],
  },
  {
    path: 'compartidos',
    loadComponent: () => import('./pages/compartidos/compartidos').then((m) => m.Compartidos),
    canActivate: [authGuard],
  },
  { path: '**', redirectTo: '' },
];
