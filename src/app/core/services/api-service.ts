import { Service, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserData, ApiResponse } from '../../models/api-models';
import {
    LoginCredentials,
    LoginResponse,
    LogoutResponse,
    SessionResponse
} from '../../models/auth-models';

@Service()
export class ApiService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = '/api';

    login(credentials: LoginCredentials): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(
            `${this.apiUrl}/login.php`,
            credentials
        );
    }

    logout(): Observable<LogoutResponse> {
        return this.http.post<LogoutResponse>(
            `${this.apiUrl}/logout.php`,
            {}
        );
    }

    getSession(): Observable<SessionResponse> {
        return this.http.get<SessionResponse>(
            `${this.apiUrl}/session.php`
        );
    }

    getUserData(): Observable<UserData> {
        return this.http.get<UserData>(
            `${this.apiUrl}/data.php`
        );
    }

    saveUserData(data: UserData): Observable<ApiResponse> {
        return this.http.post<ApiResponse>(
            `${this.apiUrl}/data.php`,
            data
        );
    }
}