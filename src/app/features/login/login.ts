import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LanguageService } from '../../core/services/language-service';

@Component({
  imports: [RouterLink],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  private readonly router = inject(Router);
  readonly languageService = inject(LanguageService);

  guestLogin(): void {
    this.router.navigate(['/summary']);
  }
}