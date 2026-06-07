import { Component, Input, inject } from '@angular/core';
import { ThemeService } from '../../../core/services/theme.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [IconComponent],
  template: `
    <button
      type="button"
      [class]="buttonClass"
      (click)="theme.toggle()"
      [attr.aria-label]="theme.mode() === 'light' ? 'Switch to dark mode' : 'Switch to light mode'"
    >
      @if (theme.mode() === 'light') {
        <app-icon name="moon" [size]="18" />
      } @else {
        <app-icon name="sun" [size]="18" />
      }
    </button>
  `,
})
export class ThemeToggleComponent {
  @Input() buttonClass = 'ui-btn-icon';

  readonly theme = inject(ThemeService);
}
