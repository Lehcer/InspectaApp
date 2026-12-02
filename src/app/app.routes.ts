import type { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [

  {
    path: 'login',
    loadComponent: () =>
      import('./presentation/pages/login/login.page')
        .then(m => m.LoginPage)
  },

  {
    path: 'inspecciones',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./presentation/pages/inspecciones/inspecciones.page')
        .then(m => m.InspeccionesPage)
  },

  {
    path: 'nueva-inspeccion',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./presentation/pages/nueva-inspeccion/nueva-inspeccion.page')
        .then(m => m.NuevaInspeccionPage)
  },
  {
    path: 'perfil',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./presentation/pages/perfil/perfil.page')
        .then(m => m.PerfilPage)
  },

  {
  path: 'detalle-inspeccion/:id',
  canActivate: [authGuard],
  loadComponent: () =>
    import('./presentation/pages/detalle-inspeccion/detalle-inspeccion.page')
      .then(m => m.DetalleInspeccionPage)
},
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  {
    path: '**',
    redirectTo: 'login'
  }

];