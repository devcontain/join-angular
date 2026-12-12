import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
    },
    {
        path: 'login',
        loadComponent: () => import('./features/login/login').then(m => m.Login)
    },
    {
        path: 'summary',
        canActivate: [authGuard],
        loadComponent: () => import('./features/summary/summary').then(m => m.Summary)
    },
    {
        path: 'board',
        canActivate: [authGuard],
        loadComponent: () => import('./features/board/board').then(m => m.Board)
    },
    {
        path: 'add-task',
        canActivate: [authGuard],
        loadComponent: () => import('./features/add-task/add-task').then(m => m.AddTask)
    },
    {
        path: 'contacts',
        canActivate: [authGuard],
        loadComponent: () => import('./features/contacts/contacts').then(m => m.Contacts)
    },
    {
        path: 'help',
        canActivate: [authGuard],
        loadComponent: () => import('./features/help/help').then(m => m.Help)
    },
    {
        path: 'legal-notice',
        loadComponent: () => import('./features/legal-notice/legal-notice').then(m => m.LegalNotice)
    },
    {
        path: 'privacy-policy',
        loadComponent: () => import('./features/privacy-policy/privacy-policy').then(m => m.PrivacyPolicy)
    },
    {
        path: '**',
        redirectTo: 'login'
    }
];