import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AiFilterChip } from '../../../../core/models/ai.models';
import { DoctorSearchFilters } from '../../../utils/doctor-search.util';
import { IconComponent } from '../../icon/icon.component';

@Component({
  selector: 'app-ai-filter-chips',
  standalone: true,
  imports: [IconComponent],
  template: `
    @if (chips.length) {
      <div class="flex flex-wrap items-center gap-2.5">
        <span class="text-xs font-medium text-content-muted">AI parsed:</span>
        @for (chip of chips; track chip.key) {
          <span class="ui-ai-chip">
            <span>{{ chip.label }}: {{ chip.value }}</span>
            <button type="button" class="ui-ai-chip-remove" (click)="remove.emit(chip.key)" [attr.aria-label]="'Remove ' + chip.label">
              <app-icon name="x" [size]="12" />
            </button>
          </span>
        }
      </div>
    }
  `,
})
export class AiFilterChipsComponent {
  @Input({ required: true }) chips: AiFilterChip[] = [];
  @Output() remove = new EventEmitter<keyof DoctorSearchFilters>();
}
