import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { TabsComponent, TabItem } from '../../tabs/tabs.component';

export interface DashboardFilterChip {
  id: string;
  label: string;
  count?: number;
}

@Component({
  selector: 'app-dashboard-filter-bar',
  standalone: true,
  imports: [TabsComponent],
  template: `
    <div class="ui-dashboard-toolbar">
      <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div class="min-w-0">
          @if (title) {
            <p class="ui-dashboard-toolbar-title">{{ title }}</p>
          }
          @if (summary) {
            <p class="ui-dashboard-toolbar-summary">{{ summary }}</p>
          }
        </div>
        <div class="flex flex-wrap items-center gap-2 sm:shrink-0">
          <ng-content select="[dashboardActions]" />
          @if (periodTabs.length) {
            <app-tabs
              [tabs]="periodTabs"
              [active]="activePeriod()"
              (tabChange)="onPeriodChange($event)"
            />
          }
        </div>
      </div>

      @if (chips.length) {
        <div class="ui-dashboard-chips">
          @for (chip of chips; track chip.id) {
            <button
              type="button"
              class="ui-dashboard-chip"
              [class.ui-dashboard-chip-active]="activeChip() === chip.id"
              (click)="onChipChange(chip.id)"
            >
              {{ chip.label }}
              @if (chip.count !== undefined) {
                <span class="ui-dashboard-chip-count">{{ chip.count }}</span>
              }
            </button>
          }
        </div>
      }
    </div>
  `,
})
export class DashboardFilterBarComponent {
  @Input() title = '';
  @Input() summary = '';
  @Input() periodTabs: TabItem[] = [];
  @Input() chips: DashboardFilterChip[] = [];

  @Input() set period(value: string) {
    this.activePeriod.set(value);
  }

  @Input() set chip(value: string) {
    this.activeChip.set(value);
  }

  @Output() periodChange = new EventEmitter<string>();
  @Output() chipChange = new EventEmitter<string>();

  readonly activePeriod = signal('');
  readonly activeChip = signal('all');

  onPeriodChange(id: string): void {
    this.activePeriod.set(id);
    this.periodChange.emit(id);
  }

  onChipChange(id: string): void {
    this.activeChip.set(id);
    this.chipChange.emit(id);
  }
}
