import { Component, Input } from '@angular/core';

export interface DonutSegment {
  label: string;
  value: number;
}

@Component({
  selector: 'app-donut-chart',
  standalone: true,
  template: `
    <div class="flex items-center gap-6">
      <div class="relative shrink-0" [style.width.px]="size" [style.height.px]="size">
        <svg [attr.viewBox]="'0 0 ' + size + ' ' + size" class="h-full w-full -rotate-90">
          @for (seg of segments; track seg.label) {
            <circle
              [attr.cx]="size / 2"
              [attr.cy]="size / 2"
              [attr.r]="radius"
              fill="none"
              stroke="currentColor"
              [attr.stroke-width]="stroke"
              [attr.stroke-dasharray]="seg.dash"
              [attr.stroke-dashoffset]="seg.offset"
              class="transition-all"
              [class]="seg.colorClass"
            />
          }
        </svg>
        <div class="absolute inset-0 flex flex-col items-center justify-center">
          <span class="text-2xl font-semibold tracking-tight text-content">{{ total }}</span>
          <span class="text-[10px] uppercase tracking-wide text-content-muted">{{ centerLabel }}</span>
        </div>
      </div>
      <div class="min-w-0 flex-1 space-y-3">
        @for (seg of data; track seg.label; let i = $index) {
          <div class="flex items-center justify-between gap-3 text-sm">
            <div class="flex items-center gap-2">
              <span class="h-2 w-2 rounded-full" [class]="segLegendClass(i)"></span>
              <span class="text-content-secondary">{{ seg.label }}</span>
            </div>
            <span class="font-medium text-content">{{ seg.value }}%</span>
          </div>
        }
      </div>
    </div>
  `,
})
export class DonutChartComponent {
  @Input({ required: true }) data: DonutSegment[] = [];
  @Input() size = 120;
  @Input() centerLabel = 'Total';

  readonly stroke = 10;

  get radius(): number {
    return (this.size - this.stroke) / 2;
  }

  get circumference(): number {
    return 2 * Math.PI * this.radius;
  }

  get total(): number {
    return this.data.reduce((s, d) => s + d.value, 0);
  }

  readonly segmentColors = ['text-brand-600', 'text-brand-400', 'text-brand-300', 'text-brand-200'];
  readonly legendColors = ['bg-brand-600', 'bg-brand-400', 'bg-brand-300', 'bg-brand-200'];

  segLegendClass(i: number): string {
    return this.legendColors[i % this.legendColors.length];
  }

  get segments(): { label: string; dash: string; offset: number; colorClass: string }[] {
    let offset = 0;
    const total = this.total || 1;
    return this.data.map((d, i) => {
      const len = (d.value / total) * this.circumference;
      const seg = {
        label: d.label,
        dash: `${len} ${this.circumference - len}`,
        offset: -offset,
        colorClass: this.segmentColors[i % this.segmentColors.length],
      };
      offset += len;
      return seg;
    });
  }
}
