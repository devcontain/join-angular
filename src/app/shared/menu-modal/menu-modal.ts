import { Component, output, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';
import { LanguageService } from '../../core/services/language-service';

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

  logout(): void {
    this.closed.emit();
    this.router.navigate(['/login']);
  }

  closeMenu(): void {
    this.closed.emit();
  }
}
