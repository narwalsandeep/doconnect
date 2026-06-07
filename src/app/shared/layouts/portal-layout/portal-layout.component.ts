import { Component, Input, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { NavItem } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { PageContextService } from '../../../core/services/page-context.service';
import { resolveNavIcon } from '../../../core/utils/nav-icon.util';
import { IconComponent } from '../../components/icon/icon.component';
import { ThemeToggleComponent } from '../../components/theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-portal-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ThemeToggleComponent, IconComponent],
  template: `
    <div class="flex h-full min-h-screen w-full bg-surface-secondary">
      <aside
        class="ui-portal-sidebar fixed inset-y-0 left-0 z-40 flex flex-col border-r border-border transition-transform lg:static lg:translate-x-0"
        [class.max-lg:-translate-x-full]="!sidebarOpen()"
        [class.max-lg:translate-x-0]="sidebarOpen()"
      >
        <div class="ui-portal-sidebar-brand flex h-14 items-center gap-2.5">
          <div class="flex h-9 w-9 items-center justify-center rounded-button border border-border bg-surface">
            <app-icon name="stethoscope" [size]="18" className="ui-icon-accent" />
          </div>
          <div>
            <p class="ui-portal-sidebar-brand-title">Doconnect</p>
            <p class="ui-portal-sidebar-brand-subtitle">{{ portalLabel }}</p>
          </div>
        </div>

        <nav class="ui-portal-nav">
          @for (item of navItems; track item.route) {
            <a
              [routerLink]="item.route"
              routerLinkActive="ui-nav-link-active"
              [routerLinkActiveOptions]="{ exact: false }"
              class="ui-nav-link"
              (click)="sidebarOpen.set(false)"
            >
              <app-icon [name]="item.icon" [size]="18" className="ui-nav-icon" />
              <span class="ui-portal-nav-label">{{ item.label }}</span>
            </a>
          }
        </nav>

        <div class="border-t border-border p-2.5">
          <div class="flex items-center gap-2.5 rounded-button border border-border bg-surface-secondary px-2.5 py-2">
            <img [src]="auth.currentUser()?.avatar" class="h-9 w-9 rounded-full object-cover ring-1 ring-border" alt="" />
            <div class="min-w-0 flex-1">
              <p class="ui-portal-nav-label truncate text-content">{{ auth.currentUser()?.firstName }} {{ auth.currentUser()?.lastName }}</p>
              <p class="truncate text-xs font-medium text-content-muted">{{ auth.currentUser()?.email }}</p>
            </div>
          </div>
        </div>
      </aside>

      @if (sidebarOpen()) {
        <div class="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm lg:hidden" (click)="sidebarOpen.set(false)"></div>
      }

      <div class="flex min-h-screen min-w-0 flex-1 flex-col">
        <header class="ui-portal-topbar sticky top-0 z-20 flex min-h-14 items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div class="flex min-w-0 flex-1 items-center gap-3">
            <button type="button" class="ui-btn-icon shrink-0 lg:hidden" (click)="sidebarOpen.set(true)">
              <app-icon name="menu" [size]="18" />
            </button>
            @if (pageContext.title()) {
              <div class="flex min-w-0 items-center gap-3">
                <div class="ui-portal-topbar-icon shrink-0" aria-hidden="true">
                  <app-icon [name]="activeNavIcon()" [size]="20" className="ui-icon-accent" />
                </div>
                <div class="min-w-0">
                  <h1 class="ui-portal-topbar-title truncate">{{ pageContext.title() }}</h1>
                  @if (pageContext.subtitle()) {
                    <p class="ui-portal-topbar-subtitle truncate">{{ pageContext.subtitle() }}</p>
                  }
                </div>
              </div>
            }
          </div>
          <div class="flex shrink-0 items-center gap-1 sm:gap-2">
            <div class="relative">
              <button type="button" class="ui-portal-topbar-action relative" (click)="notifOpen.set(!notifOpen())">
                <app-icon name="bell" [size]="18" />
                @if (unreadCount > 0) {
                  <span class="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-500"></span>
                }
              </button>
              @if (notifOpen()) {
                <div class="absolute right-0 mt-2 w-80 overflow-hidden rounded-card border border-border bg-surface shadow-dropdown">
                  <div class="border-b border-border px-4 py-3">
                    <p class="text-sm font-semibold text-content">Notifications</p>
                  </div>
                  @for (n of mock.notifications; track n.id) {
                    <div class="border-b border-border px-4 py-3 last:border-0" [class.opacity-50]="n.read">
                      <p class="text-sm font-medium text-content">{{ n.title }}</p>
                      <p class="mt-0.5 text-xs text-content-muted">{{ n.message }}</p>
                    </div>
                  }
                </div>
              }
            </div>
            <app-theme-toggle buttonClass="ui-portal-topbar-action" />
            <a routerLink="/" class="ui-portal-topbar-action" aria-label="Website" title="Website">
              <app-icon name="globe" [size]="18" />
            </a>
            <button type="button" class="ui-portal-topbar-action-danger" (click)="auth.logout()">
              <app-icon name="log-out" [size]="18" />
            </button>
          </div>
        </header>

        <main class="flex-1 overflow-y-auto">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
})
export class PortalLayoutComponent implements OnInit, OnDestroy {
  @Input({ required: true }) navItems!: NavItem[];
  @Input({ required: true }) portalLabel!: string;

  readonly auth = inject(AuthService);
  readonly mock = inject(MockDataService);
  readonly pageContext = inject(PageContextService);
  private readonly router = inject(Router);

  readonly sidebarOpen = signal(false);
  readonly notifOpen = signal(false);
  readonly unreadCount = this.mock.notifications.filter((n) => !n.read).length;
  private readonly currentUrl = signal(this.router.url);

  readonly activeNavIcon = computed(() => resolveNavIcon(this.currentUrl(), this.navItems));

  ngOnInit(): void {
    this.pageContext.enablePortalChrome();
    this.pageContext.syncRoute(this.router.url);
    this.currentUrl.set(this.router.url);

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event) => {
        const url = (event as NavigationEnd).urlAfterRedirects;
        this.pageContext.syncRoute(url);
        this.currentUrl.set(url);
      });
  }

  ngOnDestroy(): void {
    this.pageContext.disablePortalChrome();
  }
}
