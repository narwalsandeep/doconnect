import { Component, Input } from '@angular/core';

export interface ChartPoint {
  label: string;
  value: number;
}

@Component({
  selector: 'app-area-chart',
  standalone: true,
  template: `
    <div class="flex h-full min-h-0 flex-col">
      <div class="min-h-0 flex-1">
        <svg [attr.viewBox]="'0 0 ' + width + ' ' + height" class="block h-full w-full" preserveAspectRatio="none">
        <defs>
          <linearGradient [id]="gradientId" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="currentColor" stop-opacity="0.12" />
            <stop offset="100%" stop-color="currentColor" stop-opacity="0" />
          </linearGradient>
        </defs>
        @for (y of gridLines; track y) {
          <line [attr.x1]="padding" [attr.y1]="y" [attr.x2]="width - padding" [attr.y2]="y" stroke="currentColor" stroke-opacity="0.08" />
        }
        <path [attr.d]="areaPath" [attr.fill]="'url(#' + gradientId + ')'" class="text-brand-600" />
        <path [attr.d]="linePath" fill="none" stroke="currentColor" stroke-width="2" class="text-brand-600" stroke-linecap="round" stroke-linejoin="round" />
        @for (dot of dots; track dot.i) {
          <circle [attr.cx]="dot.x" [attr.cy]="dot.y" r="3.5" fill="currentColor" class="text-brand-600" />
        }
        </svg>
      </div>
      <div class="mt-2 flex shrink-0 justify-between px-1">
        @for (p of data; track p.label) {
          <span class="text-[10px] font-medium uppercase tracking-wide text-content-muted">{{ p.label }}</span>
        }
      </div>
    </div>
  `,
})
export class AreaChartComponent {
  @Input({ required: true }) data: ChartPoint[] = [];
  @Input() height = 200;
  @Input() width = 600;

  readonly padding = 8;
  readonly gradientId = 'area-' + Math.random().toString(36).slice(2);

  get max(): number {
    return Math.max(...this.data.map((d) => d.value), 1);
  }

  get gridLines(): number[] {
    const h = this.height - this.padding * 2;
    return [0, 1, 2, 3].map((i) => this.padding + (h / 3) * i);
  }

  get points(): { x: number; y: number }[] {
    const w = this.width - this.padding * 2;
    const h = this.height - this.padding * 2;
    return this.data.map((d, i) => ({
      x: this.padding + (w / Math.max(this.data.length - 1, 1)) * i,
      y: this.padding + h - (d.value / this.max) * h,
    }));
  }

  get linePath(): string {
    return this.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  }

  get areaPath(): string {
    const base = this.height - this.padding;
    const line = this.linePath.replace('M', '');
    const last = this.points[this.points.length - 1];
    const first = this.points[0];
    return `M ${first.x} ${base} L ${line} L ${last.x} ${base} Z`;
  }

  get dots(): { x: number; y: number; i: number }[] {
    return this.points.map((p, i) => ({ ...p, i }));
  }
}
