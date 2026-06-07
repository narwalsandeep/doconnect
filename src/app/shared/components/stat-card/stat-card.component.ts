import { Component, Input } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="ui-stat-card">
      <div class="flex items-start justify-between gap-4">
        <div class="min-w-0">
          <p class="text-xs font-medium uppercase tracking-wide text-content-muted">{{ label }}</p>
          <p class="ui-stat-card-value">{{ value }}</p>
          @if (change) {
            <div class="ui-stat-card-change">
              <app-icon
                [name]="changePositive ? 'trending-up' : 'trending-down'"
                [size]="14"
                [className]="changePositive ? 'text-brand-600' : 'text-content-muted'"
              />
              <span class="text-xs" [class.text-brand-600]="changePositive" [class.text-content-muted]="!changePositive">{{ change }}</span>
            </div>
          }
        </div>
        @if (icon) {
          <div class="ui-stat-icon" [class]="statIconClass()">
            <app-icon [name]="icon" [size]="18" className="ui-icon-inherit" />
          </div>
        }
      </div>
    </div>
  `,
})
export class StatCardComponent {
  @Input({ required: true }) label!: string;
  @Input({ required: true }) value!: string | number;
  @Input() icon = '';
  @Input() iconTone: 'brand' | 'danger' | 'info' = 'brand';
  @Input() change = '';
  @Input() changePositive = true;

  statIconClass(): string {
    if (this.iconTone === 'danger') return 'ui-stat-icon-danger';
    if (this.iconTone === 'info') return 'ui-stat-icon-info';
    return '';
  }
}
