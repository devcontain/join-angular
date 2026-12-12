import { Service, inject, signal, computed } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { ApiService } from './api-service';
import { AuthMode, LoginCredentials, LoginResponse, SessionResponse, LogoutResponse } from '../../models/auth-models';

@Service()
export class AuthService {
    private readonly apiService = inject(ApiService);

    private readonly mode = signal<AuthMode>('anonymous');
    private readonly name = signal('');
    private readonly id = signal<number | null>(null);

    readonly authMode = this.mode.asReadonly();
    readonly userName = this.name.asReadonly();
    readonly userId = this.id.asReadonly();

    readonly isGuest = computed(() => this.mode() === 'guest');
    readonly isAuthenticated = computed(() => this.mode() === 'authenticated');
    readonly isLoggedIn = computed(() => this.mode() !== 'anonymous');

    login(credentials: LoginCredentials): Observable<LoginResponse> {
        return this.apiService.login(credentials).pipe(
            tap(response => {
                if (response.success) {
                    this.setAuthenticated(response.user.id, response.user.name);
                }
            })
        );
    }

    guestLogin(): void {
        this.id.set(null);
        this.name.set('Guest');
        this.mode.set('guest');
    }

    checkSession(): Observable<boolean> {
        return this.apiService.getSession().pipe(
            map((response: SessionResponse) => {
                if (response.authenticated) {
                    this.setAuthenticated(response.user_id, response.name);
                    return true;
                }

                this.resetAuth();
                return false;
            })
        );
    }

    logout(): Observable<LogoutResponse> {
        return this.apiService.logout().pipe(
            tap(response => {
                if (response.success) {
                    this.resetAuth();
                }
            })
        );
    }

    resetAuth(): void {
        this.id.set(null);
        this.name.set('');
        this.mode.set('anonymous');
    }

    private setAuthenticated(id: number, name: string): void {
        this.id.set(id);
        this.name.set(name);
        this.mode.set('authenticated');
    }
}