import { Component, output, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { LanguageService } from '../../core/services/language-service';
import { AuthService } from '../../core/services/auth-service';
import { UserDataService } from '../../core/services/user-data-service';

@Component({
  imports: [RouterLink],
  selector: 'app-menu-modal',
  styleUrl: './menu-modal.scss',
  templateUrl: './menu-modal.html',
})
export class MenuModal {
  readonly closed = output<void>();
  readonly languageService = inject(LanguageService);

  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly userDataService = inject(UserDataService);

  readonly isLoggingOut = signal(false);
  readonly logoutError = signal(false);

  async logout(): Promise<void> {
    if (this.isLoggingOut()) return;

    this.logoutError.set(false);
    this.isLoggingOut.set(true);

    try {
      if (!await this.closeUserSession()) {
        this.logoutError.set(true);
        return;
      }

      await this.finishLogout();
    } catch (error) {
      this.logoutError.set(true);
      console.error('Logout failed:', error);
    } finally {
      this.isLoggingOut.set(false);
    }
  }

  private async closeUserSession(): Promise<boolean> {
    if (!this.authService.isAuthenticated()) return true;

    const saved = await this.userDataService.flushChanges();

    if (!saved) return false;

    const response = await firstValueFrom(
      this.authService.logout()
    );

    return response.success;
  }

  private async finishLogout(): Promise<void> {
    this.authService.resetAuth();
    this.userDataService.resetData();

    this.closed.emit();

    await this.router.navigate(['/login']);
  }

  closeMenu(): void {
    if (this.isLoggingOut()) return;

    this.closed.emit();
  }
}