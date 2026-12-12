import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../services/auth-service';

export const authGuard: CanActivateFn = () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (authService.isLoggedIn()) {
        return true;
    }

    return authService.checkSession().pipe(
        map(authenticated =>
            authenticated ? true : router.createUrlTree(['/login'])
        ),
        catchError((error: HttpErrorResponse) => {
            authService.resetAuth();

            if (error.status !== 401) {
                console.error('Session check failed:', error);
            }

            return of(router.createUrlTree(['/login']));
        })
    );
};