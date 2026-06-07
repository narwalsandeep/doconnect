import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { IconComponent } from '../../components/icon/icon.component';
import { ThemeToggleComponent } from '../../components/theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, ThemeToggleComponent, IconComponent],
  template: `
    <div class="flex min-h-screen w-full flex-col bg-surface-secondary">
      <header class="flex w-full items-center justify-between px-5 py-4 sm:px-8 lg:px-10">
        <a routerLink="/" class="flex items-center gap-3">
          <div class="flex h-9 w-9 items-center justify-center rounded-button border border-border bg-surface">
            <app-icon name="stethoscope" [size]="18" className="text-content" />
          </div>
          <span class="text-sm font-semibold tracking-tight text-content">Doconnect</span>
        </a>
        <app-theme-toggle />
      </header>

      <main class="flex flex-1 items-center justify-center px-5 py-8 sm:px-8">
        <div class="w-full max-w-md">
          <router-outlet />
        </div>
      </main>

      <footer class="py-6 text-center text-xs text-content-muted">
        © 2026 Doconnect
      </footer>
    </div>
  `,
})
export class AuthLayoutComponent {}
