import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { LanguageService } from '../../core/services/language-service';
import { AuthService } from '../../core/services/auth-service';
import { UserDataService } from '../../core/services/user-data-service';

@Component({
  imports: [RouterLink],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  readonly languageService = inject(LanguageService);
  readonly userDataService = inject(UserDataService);

  readonly isLoading = signal(false);

  readonly loginError = signal<
    '' |
    'invalidCredentials' |
    'tooManyAttempts' |
    'serverError' |
    'dataLoadError'
  >('');

  async login(email: string, password: string): Promise<void> {
    if (this.isLoading()) return;

    if (this.isUserReady()) {
      await this.router.navigate(['/summary']);
      return;
    }

    this.loginError.set('');
    this.isLoading.set(true);

    try {
      await this.authenticateUser(email, password);
    } catch (error) {
      this.handleLoginError(error);
    } finally {
      this.isLoading.set(false);
    }
  }

  private isUserReady(): boolean {
    return this.authService.isAuthenticated() &&
      this.userDataService.isLoaded();
  }

  private async authenticateUser(
    email: string,
    password: string
  ): Promise<void> {
    this.userDataService.resetData();

    const response = await firstValueFrom(
      this.authService.login({
        email: email.trim(),
        password
      })
    );

    if (!response.success) {
      this.loginError.set('invalidCredentials');
      return;
    }

    await this.loadUserDataAndNavigate();
  }

  private async loadUserDataAndNavigate(): Promise<void> {
    const loaded = await firstValueFrom(
      this.userDataService.loadUserData()
    );

    if (!loaded) {
      this.loginError.set('dataLoadError');
      return;
    }

    await this.router.navigate(['/summary']);
  }

  private handleLoginError(error: unknown): void {
    if (error instanceof HttpErrorResponse) {
      switch (error.status) {
        case 401:
          this.loginError.set('invalidCredentials');
          return;

        case 429:
          this.loginError.set('tooManyAttempts');
          return;
      }
    }

    this.loginError.set('serverError');
  }

  async guestLogin(): Promise<void> {
    if (this.isLoading()) return;

    this.loginError.set('');
    this.isLoading.set(true);

    try {
      if (this.isUserReady()) {
        await this.router.navigate(['/summary']);
        return;
      }

      if (!await this.closeExistingSession()) return;

      await this.startGuestSession();
    } catch {
      this.loginError.set('serverError');
    } finally {
      this.isLoading.set(false);
    }
  }

  private async closeExistingSession(): Promise<boolean> {
    if (!this.authService.isAuthenticated()) return true;

    const response = await firstValueFrom(
      this.authService.logout()
    );

    if (!response.success) {
      this.loginError.set('serverError');
      return false;
    }

    return true;
  }

  private async startGuestSession(): Promise<void> {
    this.authService.guestLogin();
    this.userDataService.loadGuestData();

    await this.router.navigate(['/summary']);
  }
}