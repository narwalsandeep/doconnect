import {
  AfterContentChecked,
  Component,
  ElementRef,
  Input,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageBreadcrumb } from '../../../core/models/page-context.model';
import { PageContextService } from '../../../core/services/page-context.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [RouterLink, IconComponent],
  template: `
    @if (showHeader()) {
      <div
        class="ui-page-header flex flex-col gap-2 sm:flex-row sm:items-center"
        [class.ui-page-header-compact]="pageContext.portalChrome()"
        [class.ui-page-header-actions-only]="actionsOnly()"
        [class.sm:justify-between]="visibleBreadcrumbs().length || !pageContext.portalChrome()"
        [class.sm:justify-end]="actionsOnly()"
      >
        @if (visibleBreadcrumbs().length || (!pageContext.portalChrome() && (title || subtitle))) {
          <div class="min-w-0">
            @if (visibleBreadcrumbs().length) {
              <nav class="ui-page-breadcrumbs flex items-center gap-1.5 text-xs text-content-muted">
                @for (crumb of visibleBreadcrumbs(); track crumb.label; let last = $last) {
                  @if (!last && crumb.route) {
                    <a [routerLink]="crumb.route" class="transition-colors hover:text-content">{{ crumb.label }}</a>
                    <app-icon name="chevron-down" [size]="12" className="ui-icon -rotate-90" />
                  } @else {
                    <span [class.text-content]="last">{{ crumb.label }}</span>
                  }
                }
              </nav>
            }
            @if (!pageContext.portalChrome()) {
              @if (title) {
                <h1 class="text-2xl font-semibold tracking-tight text-content">{{ title }}</h1>
              }
              @if (subtitle) {
                <p class="mt-1 text-sm text-content-muted">{{ subtitle }}</p>
              }
            }
          </div>
        }
        <div #actionsSlot class="flex shrink-0 items-center gap-2">
          <ng-content />
        </div>
      </div>
    }
  `,
})
export class PageHeaderComponent implements AfterContentChecked {
  readonly pageContext = inject(PageContextService);

  @ViewChild('actionsSlot', { static: true }) private actionsSlot?: ElementRef<HTMLElement>;

  /** Shown on public pages only; portal titles render in the top bar. */
  @Input() title = '';
  @Input() subtitle = '';
  @Input() breadcrumbs: PageBreadcrumb[] = [];

  private readonly hasActions = signal(false);

  readonly visibleBreadcrumbs = computed(() =>
    this.pageContext.portalChrome() ? [] : this.breadcrumbs
  );

  readonly actionsOnly = computed(
    () =>
      this.pageContext.portalChrome() &&
      !this.visibleBreadcrumbs().length &&
      !this.title &&
      !this.subtitle
  );

  readonly showHeader = computed(() => {
    if (!this.pageContext.portalChrome()) {
      return true;
    }
    return this.hasActions();
  });

  ngAfterContentChecked(): void {
    const el = this.actionsSlot?.nativeElement;
    const has =
      !!el &&
      (el.children.length > 0 || (el.textContent?.replace(/\s/g, '').length ?? 0) > 0);
    if (has !== this.hasActions()) {
      this.hasActions.set(has);
    }
  }
}
