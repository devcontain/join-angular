import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LanguageService } from '../../core/services/language-service';
import { AuthService } from '../../core/services/auth-service';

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

  guestLogin(): void {
    this.authService.guestLogin();
    this.router.navigate(['/summary']);
  }
}