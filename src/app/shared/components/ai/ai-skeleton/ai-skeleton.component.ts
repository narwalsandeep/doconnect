import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-ai-skeleton',
  standalone: true,
  template: `
    <div class="space-y-2.5">
      @for (line of lines; track line) {
        <div [class]="line === 'short' ? 'ui-ai-skeleton-line-short' : 'ui-ai-skeleton-line-full'"></div>
      }
    </div>
  `,
})
export class AiSkeletonComponent {
  @Input() lines: ('full' | 'short')[] = ['full', 'full', 'short'];
}
