import { Component, Input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [LucideDynamicIcon],
  template: `
    <svg
      lucideIcon
      [lucideIcon]="name"
      [size]="size"
      [strokeWidth]="strokeWidth"
      [class]="className"
    ></svg>
  `,
})
export class IconComponent {
  @Input({ required: true }) name!: string;
  @Input() size = 18;
  @Input() strokeWidth = 1.75;
  @Input() className = 'ui-icon-inherit';
}
