import { Component, Input } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="flex items-center gap-0.5">
      @for (star of stars; track star) {
        <app-icon name="star" [size]="size" [className]="star <= rating ? 'text-brand-600' : 'text-content-muted/40'" />
      }
      @if (showValue) {
        <span class="ml-1 text-xs font-medium text-content-secondary">{{ rating.toFixed(1) }}</span>
      }
      @if (count !== undefined) {
        <span class="ml-0.5 text-[11px] text-content-muted">({{ count }})</span>
      }
    </div>
  `,
})
export class StarRatingComponent {
  @Input({ required: true }) rating!: number;
  @Input() count?: number;
  @Input() showValue = true;
  @Input() size = 14;

  readonly stars = [1, 2, 3, 4, 5];
}
