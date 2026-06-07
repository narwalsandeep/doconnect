import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { PUBLIC_NAV } from '../../../core/config/nav.config';
import { AuthService } from '../../../core/services/auth.service';
import { SAMPLE_CONTACT } from '../../../core/config/sample-data.config';
import { IconComponent } from '../../components/icon/icon.component';
import { ThemeToggleComponent } from '../../components/theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ThemeToggleComponent, IconComponent],
  template: `
    <div class="flex min-h-screen w-full flex-col bg-surface-secondary">
      <header class="sticky top-0 z-30 border-b border-border bg-surface/95 px-5 backdrop-blur-lg sm:px-8 lg:px-12">
        <div class="ui-public-container flex h-[4.25rem] items-center justify-between gap-6">
          <a routerLink="/" class="flex shrink-0 items-center gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-button ui-surface-brand shadow-sm">
              <app-icon name="stethoscope" [size]="20" className="ui-icon-inherit" />
            </div>
            <div>
              <span class="block text-sm font-semibold tracking-tight text-content">Doconnect</span>
              <span class="block text-[10px] uppercase tracking-wider text-content-muted">Medical network</span>
            </div>
          </a>

          <nav class="hidden items-center gap-0.5 lg:flex">
            @for (item of nav; track item.route) {
              <a
                [routerLink]="item.route"
                routerLinkActive="bg-brand-50 text-brand-700"
                [routerLinkActiveOptions]="linkActiveOptions(item.route)"
                class="flex items-center gap-2 rounded-button px-3.5 py-2.5 text-sm font-medium text-content-muted transition-colors hover:bg-surface-secondary hover:text-content"
              >
                <app-icon [name]="item.icon" [size]="16" />
                {{ item.label }}
              </a>
            }
          </nav>

          <div class="flex shrink-0 items-center gap-2">
            <a routerLink="/find-doctors" class="ui-btn-secondary hidden text-sm md:inline-flex">
              <app-icon name="search" [size]="16" /> Find Doctors
            </a>
            <app-theme-toggle />
            @if (auth.isAuthenticated()) {
              <a [routerLink]="auth.portalRoute()" class="ui-btn-primary text-sm">Portal</a>
            } @else {
              <a routerLink="/auth/login" class="ui-btn-secondary hidden text-sm sm:inline-flex">Sign In</a>
              <a routerLink="/auth/signup" class="ui-btn-primary text-sm">Sign Up</a>
            }
          </div>
        </div>
      </header>

      <main class="w-full flex-1">
        <router-outlet />
      </main>

      <footer class="w-full border-t border-border bg-surface px-5 sm:px-8 lg:px-12">
        <div class="ui-public-container grid gap-12 py-16 lg:grid-cols-12 lg:py-20">
          <div class="lg:col-span-4">
            <div class="flex items-center gap-3">
              <div class="flex h-10 w-10 items-center justify-center rounded-button ui-surface-brand">
                <app-icon name="stethoscope" [size]="18" className="ui-icon-inherit" />
              </div>
              <p class="text-lg font-semibold text-content">Doconnect</p>
            </div>
            <p class="mt-4 max-w-sm text-sm leading-relaxed text-content-muted">
              A global platform to search specialists, book video consultations, and access multidisciplinary medical services — elegantly, securely, and on your schedule.
            </p>
            <div class="mt-6 flex gap-3">
              <span class="ui-badge-brand">GDPR Compliant</span>
              <span class="ui-badge-neutral">Verified Doctors</span>
            </div>
          </div>
          <div class="lg:col-span-2">
            <p class="text-xs font-semibold uppercase tracking-wide text-content-muted">Discover</p>
            <ul class="mt-5 space-y-3 text-sm text-content-secondary">
              <li><a routerLink="/find-doctors" class="transition-colors hover:text-brand-600">Find Doctors</a></li>
              <li><a routerLink="/services" class="transition-colors hover:text-brand-600">Services</a></li>
              <li><a routerLink="/blogs" class="transition-colors hover:text-brand-600">Health Blog</a></li>
            </ul>
          </div>
          <div class="lg:col-span-2">
            <p class="text-xs font-semibold uppercase tracking-wide text-content-muted">Company</p>
            <ul class="mt-5 space-y-3 text-sm text-content-secondary">
              <li><a routerLink="/about" class="transition-colors hover:text-brand-600">About</a></li>
              <li><a routerLink="/faq" class="transition-colors hover:text-brand-600">FAQ</a></li>
              <li><a routerLink="/contact" class="transition-colors hover:text-brand-600">Contact</a></li>
            </ul>
          </div>
          <div class="lg:col-span-4">
            <p class="text-xs font-semibold uppercase tracking-wide text-content-muted">Contact</p>
            <ul class="mt-5 space-y-3 text-sm text-content-secondary">
              <li class="flex items-center gap-2"><app-icon name="mail" [size]="16" className="ui-icon-accent" /> {{ contact.email }}</li>
              <li class="flex items-center gap-2"><app-icon name="phone" [size]="16" className="ui-icon-accent" /> {{ contact.phone }}</li>
              <li class="flex items-center gap-2"><app-icon name="map-pin" [size]="16" className="ui-icon-accent" /> {{ contact.addressShort }}</li>
            </ul>
          </div>
        </div>
        <div class="ui-public-container border-t border-border py-6 text-center text-xs text-content-muted">
          © 2026 Doconnect. All rights reserved.
        </div>
      </footer>
    </div>
  `,
})
export class PublicLayoutComponent {
  readonly nav = PUBLIC_NAV;
  readonly auth = inject(AuthService);
  readonly contact = SAMPLE_CONTACT;

  /** Stable references — do not inline `{ exact: ... }` in the template (causes RouterLinkActive CD loops). */
  private readonly exactActiveOptions = { exact: true };
  private readonly subsetActiveOptions = { exact: false };

  linkActiveOptions(route: string): { exact: boolean } {
    return route === '/' ? this.exactActiveOptions : this.subsetActiveOptions;
  }
}
