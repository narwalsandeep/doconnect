import { Component, Input } from '@angular/core';

export interface BarChartItem {
  label: string;
  value: number;
  highlight?: boolean;
}

@Component({
  selector: 'app-bar-chart',
  standalone: true,
  template: `
    <div class="flex h-full items-end justify-between gap-2">
      @for (bar of data; track bar.label) {
        <div class="group flex flex-1 flex-col items-center gap-2">
          <span class="text-[11px] font-medium text-content-muted opacity-0 transition-opacity group-hover:opacity-100">{{ bar.value }}</span>
          <div class="relative w-full overflow-hidden rounded-md bg-surface-tertiary" [style.height.px]="chartHeight">
            <div
              class="absolute bottom-0 w-full rounded-md transition-all duration-500"
              [class.ui-chart-bar]="bar.highlight"
              [class.ui-chart-bar-muted]="!bar.highlight"
              [style.height.%]="(bar.value / max) * 100"
            ></div>
          </div>
          <span class="text-[10px] font-medium uppercase tracking-wide text-content-muted">{{ bar.label }}</span>
        </div>
      }
    </div>
  `,
})
export class BarChartComponent {
  @Input({ required: true }) data: BarChartItem[] = [];
  @Input() chartHeight = 160;

  get max(): number {
    return Math.max(...this.data.map((d) => d.value), 1);
  }
}
