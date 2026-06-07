import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
  SimpleChanges,
  ViewChild,
  ViewChildren,
  EventEmitter,
  signal,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { IconComponent } from '../icon/icon.component';

export interface TabItem {
  id: string;
  label: string;
  icon?: string;
}

@Component({
  selector: 'app-tabs',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="ui-tabs" #tabsTrack role="tablist">
      <div
        class="ui-tab-indicator"
        [class.ui-tab-indicator-ready]="indicatorReady()"
        [style.width.px]="indicatorWidth()"
        [style.transform]="indicatorTransform()"
        aria-hidden="true"
      ></div>
      @for (tab of tabs; track tab.id) {
        <button
          #tabBtn
          type="button"
          role="tab"
          class="ui-tab"
          [class.ui-tab-active]="value() === tab.id"
          [attr.aria-selected]="value() === tab.id"
          (click)="select(tab.id)"
        >
          @if (tab.icon) {
            <app-icon [name]="tab.icon" [size]="16" />
          }
          <span>{{ tab.label }}</span>
        </button>
      }
    </div>
  `,
})
export class TabsComponent implements OnInit, OnChanges, AfterViewInit, OnDestroy {
  @Input({ required: true }) tabs!: TabItem[];
  @Input() active = '';

  @ViewChild('tabsTrack') private tabsTrack?: ElementRef<HTMLElement>;
  @ViewChildren('tabBtn') private tabButtons!: QueryList<ElementRef<HTMLButtonElement>>;

  readonly value = signal('');
  readonly indicatorWidth = signal(0);
  readonly indicatorTransform = signal('translateX(0px)');
  readonly indicatorReady = signal(false);

  @Output() tabChange = new EventEmitter<string>();

  private resizeObserver?: ResizeObserver;
  private buttonsChangeSub?: Subscription;
  private pendingIndicatorFrame = 0;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['active'] && this.active !== undefined && this.active !== this.value()) {
      this.value.set(this.active || this.tabs[0]?.id || '');
    }
    if (changes['active'] || changes['tabs']) {
      this.scheduleIndicatorUpdate();
    }
  }

  ngOnInit(): void {
    if (!this.value() && this.tabs.length) {
      this.value.set(this.active || this.tabs[0].id);
    }
  }

  ngAfterViewInit(): void {
    this.buttonsChangeSub = this.tabButtons.changes.subscribe(() => {
      this.observeTabButtons();
      this.scheduleIndicatorUpdate();
    });

    const track = this.tabsTrack?.nativeElement;
    if (track && typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.scheduleIndicatorUpdate());
      this.resizeObserver.observe(track);
      this.observeTabButtons();
    }

    this.scheduleIndicatorUpdate();
  }

  ngOnDestroy(): void {
    this.buttonsChangeSub?.unsubscribe();
    this.resizeObserver?.disconnect();
    if (this.pendingIndicatorFrame) {
      cancelAnimationFrame(this.pendingIndicatorFrame);
    }
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    this.scheduleIndicatorUpdate();
  }

  select(id: string): void {
    if (this.value() === id) {
      return;
    }
    this.value.set(id);
    this.tabChange.emit(id);
    this.scheduleIndicatorUpdate();
  }

  private scheduleIndicatorUpdate(): void {
    if (this.pendingIndicatorFrame) {
      cancelAnimationFrame(this.pendingIndicatorFrame);
    }

    this.pendingIndicatorFrame = requestAnimationFrame(() => {
      this.updateIndicator();
      this.pendingIndicatorFrame = requestAnimationFrame(() => {
        this.updateIndicator();
        this.pendingIndicatorFrame = 0;
      });
    });
  }

  private observeTabButtons(): void {
    if (!this.resizeObserver) {
      return;
    }
    for (const button of this.tabButtons.toArray()) {
      this.resizeObserver.observe(button.nativeElement);
    }
  }

  private updateIndicator(): void {
    const activeId = this.value();
    const index = this.tabs.findIndex((tab) => tab.id === activeId);
    const buttons = this.tabButtons?.toArray() ?? [];
    const button = index >= 0 ? buttons[index]?.nativeElement : undefined;
    const track = this.tabsTrack?.nativeElement;

    if (!button || !track) {
      return;
    }

    const left = button.offsetLeft;
    const width = button.offsetWidth;

    this.indicatorWidth.set(width);
    this.indicatorTransform.set(`translateX(${left}px)`);
    this.indicatorReady.set(true);
  }
}
