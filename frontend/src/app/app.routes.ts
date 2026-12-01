import { Routes } from '@angular/router';
import { anonymousOnly, authenticated } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Entrar · ClipFlow',
    canActivate: [anonymousOnly],
    loadComponent: () => import('./auth/login-page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    title: 'Criar conta · ClipFlow',
    canActivate: [anonymousOnly],
    loadComponent: () => import('./auth/register-page').then((m) => m.RegisterPage),
  },
  {
    path: 'forgot-password',
    title: 'Redefinir senha · ClipFlow',
    loadComponent: () => import('./auth/forgot-password-page').then((m) => m.ForgotPasswordPage),
  },
  // Os dois links que vão por e-mail (CF-109, CF-110): o caminho é contrato com a API.
  {
    path: 'redefinir-senha',
    title: 'Nova senha · ClipFlow',
    loadComponent: () => import('./auth/reset-password-page').then((m) => m.ResetPasswordPage),
  },
  {
    path: 'confirmar-email',
    title: 'Confirmação de e-mail · ClipFlow',
    loadComponent: () => import('./auth/confirm-email-page').then((m) => m.ConfirmEmailPage),
  },
  {
    path: '',
    canActivate: [authenticated],
    loadComponent: () => import('./core/layout/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'clips' },
      {
        path: 'clips',
        title: 'Clipes · ClipFlow',
        loadComponent: () => import('./clips/clips-page').then((m) => m.ClipsPage),
      },
      {
        path: 'channels',
        title: 'Canais · ClipFlow',
        loadComponent: () => import('./channels/channels-page').then((m) => m.ChannelsPage),
      },
      {
        path: 'accounts',
        title: 'Contas · ClipFlow',
        loadComponent: () => import('./accounts/accounts-page').then((m) => m.AccountsPage),
      },
      {
        path: 'plans',
        title: 'Plano · ClipFlow',
        loadComponent: () => import('./plans/plans-page').then((m) => m.PlansPage),
      },
      {
        path: 'plans/return',
        title: 'Pagamento · ClipFlow',
        loadComponent: () => import('./plans/plans-return-page').then((m) => m.PlansReturnPage),
      },
      {
        path: 'settings',
        title: 'Ajustes · ClipFlow',
        loadComponent: () => import('./settings/settings-page').then((m) => m.SettingsPage),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
