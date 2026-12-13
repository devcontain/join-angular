import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, map, of, switchMap } from 'rxjs';
import { AuthService } from '../services/auth-service';
import { UserDataService } from '../services/user-data-service';

export const authGuard: CanActivateFn = () => {
    const authService = inject(AuthService);
    const userDataService = inject(UserDataService);
    const router = inject(Router);

    if (authService.isGuest()) {
        return activateGuest(userDataService);
    }

    if (authService.isAuthenticated()) {
        return activateUser(userDataService, router);
    }

    return restoreSession(authService, userDataService, router);
};

function activateGuest(userDataService: UserDataService): boolean {
    if (!userDataService.isLoaded()) {
        userDataService.loadGuestData();
    }

    return true;
}

function activateUser(
    userDataService: UserDataService,
    router: Router
): boolean | Observable<boolean | UrlTree> {
    if (userDataService.isLoaded()) {
        return true;
    }

    return userDataService.loadUserData().pipe(
        map(loaded => loaded ? true : router.createUrlTree(['/login']))
    );
}

function restoreSession(
    authService: AuthService,
    userDataService: UserDataService,
    router: Router
): Observable<boolean | UrlTree> {
    return authService.checkSession().pipe(
        switchMap(authenticated => {
            if (!authenticated) {
                userDataService.resetData();
                return of(router.createUrlTree(['/login']));
            }

            return userDataService.loadUserData().pipe(
                map(loaded => loaded ? true : router.createUrlTree(['/login']))
            );
        }),
        catchError((error: HttpErrorResponse) => {
            authService.resetAuth();
            userDataService.resetData();

            if (error.status !== 401) {
                console.error('Session check failed:', error);
            }

            return of(router.createUrlTree(['/login']));
        })
    );
}