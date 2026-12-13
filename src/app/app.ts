import { Component, inject, signal, computed } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { MenuModal } from './shared/menu-modal/menu-modal';
import { Menu } from './shared/menu';
import { Header } from './shared/header/header';
import { Sidebar } from './shared/sidebar/sidebar';
import { UserDataService } from './core/services/user-data-service';
import { LanguageService } from './core/services/language-service';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    MenuModal,
    Header,
    Sidebar
  ],
  host: {
    '(window:beforeunload)': 'onBeforeUnload($event)'
  },
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  readonly userDataService = inject(UserDataService);
  readonly languageService = inject(LanguageService);
  protected readonly title = signal('join-angular');
  readonly menu = inject(Menu);
  private readonly router = inject(Router);

  readonly currentRoute = toSignal(
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(event => event.urlAfterRedirects)
    ),
    { initialValue: this.router.url }
  );

  readonly isLoginPage = computed(() =>
    this.currentRoute().split(/[?#]/)[0] === '/login'
  );

  onBeforeUnload(event: BeforeUnloadEvent): void {
    if (
      this.userDataService.hasUnsavedChanges() ||
      this.userDataService.isSaving()
    ) {
      event.preventDefault();
    }
  }
}