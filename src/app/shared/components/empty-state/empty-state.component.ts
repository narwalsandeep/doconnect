import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center rounded-card border border-dashed border-border py-16 text-center">
      <div class="mb-4 text-4xl">{{ icon }}</div>
      <h3 class="text-lg font-semibold text-content">{{ title }}</h3>
      <p class="mt-2 max-w-sm text-sm text-content-muted">{{ description }}</p>
      <div class="mt-6">
        <ng-content />
      </div>
    </div>
  `,
})
export class EmptyStateComponent {
  @Input({ required: true }) title!: string;
  @Input() description = '';
  @Input() icon = '📭';
}
