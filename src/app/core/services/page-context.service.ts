import { Injectable, computed, signal } from '@angular/core';
import { PageContext } from '../models/page-context.model';
import { resolvePortalPageMeta } from '../config/portal-pages.config';

@Injectable({ providedIn: 'root' })
export class PageContextService {
  private readonly routeMeta = signal<PageContext | null>(null);
  private readonly overrideMeta = signal<PageContext | null>(null);
  readonly portalChrome = signal(false);

  readonly title = computed(() => this.overrideMeta()?.title ?? this.routeMeta()?.title ?? '');
  readonly subtitle = computed(
    () => this.overrideMeta()?.subtitle ?? this.routeMeta()?.subtitle ?? ''
  );

  enablePortalChrome(): void {
    this.portalChrome.set(true);
  }

  disablePortalChrome(): void {
    this.portalChrome.set(false);
    this.clear();
  }

  syncRoute(url: string): void {
    this.overrideMeta.set(null);
    this.routeMeta.set(resolvePortalPageMeta(url));
  }

  /** Override route defaults — e.g. dynamic entity names on detail pages. */
  set(context: Partial<PageContext>): void {
    const current: PageContext = {
      title: this.title(),
      subtitle: this.subtitle(),
    };
    this.overrideMeta.set({ ...current, ...context });
  }

  clearOverride(): void {
    this.overrideMeta.set(null);
  }

  private clear(): void {
    this.routeMeta.set(null);
    this.overrideMeta.set(null);
  }
}
