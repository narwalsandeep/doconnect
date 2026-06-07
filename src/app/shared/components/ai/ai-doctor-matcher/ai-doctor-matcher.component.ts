import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AiAssistService } from '../../../../core/services/ai-assist.service';
import { AiDoctorMatch, AiFilterChip } from '../../../../core/models/ai.models';
import { Doctor } from '../../../../core/models';
import { DoctorSearchFilters } from '../../../utils/doctor-search.util';
import { IconComponent } from '../../icon/icon.component';
import { AiDisclaimerComponent } from '../ai-disclaimer/ai-disclaimer.component';
import { AiFilterChipsComponent } from '../ai-filter-chips/ai-filter-chips.component';

@Component({
  selector: 'app-ai-doctor-matcher',
  standalone: true,
  imports: [FormsModule, IconComponent, AiDisclaimerComponent, AiFilterChipsComponent],
  template: `
    <div class="ui-ai-panel">
      <div class="ui-ai-panel-header">
        <app-icon name="sparkles" [size]="16" className="ui-icon-accent" />
        <span class="ui-ai-panel-title">Describe what you need</span>
      </div>
      <p class="mt-1 text-xs text-content-muted">
        Use plain language — we'll suggest filters and rank matching specialists.
      </p>

      <div class="ui-ai-prompt-row mt-4">
        <div class="relative min-w-0 flex-1">
          <app-icon name="sparkles" [size]="16" className="ui-search-field-icon" />
          <input
            type="text"
            class="ui-ai-prompt-input"
            placeholder="e.g. breast cancer second opinion, oncologist in UK..."
            [(ngModel)]="query"
            (keydown.enter)="runMatch()"
          />
        </div>
        <button
          type="button"
          class="ui-btn-primary ui-btn-control shrink-0"
          [disabled]="loading() || !query.trim()"
          (click)="runMatch()"
        >
          @if (loading()) {
            <span class="inline-flex items-center gap-2">
              <span class="h-3.5 w-3.5 animate-pulse rounded-full bg-on-brand/60"></span>
              Matching...
            </span>
          } @else {
            <app-icon name="sparkles" [size]="16" />
            <span>Find match</span>
          }
        </button>
      </div>

      @if (chips().length) {
        <div class="mt-3">
          <app-ai-filter-chips [chips]="chips()" (remove)="onChipRemove($event)" />
        </div>
      }

      <div class="mt-4 border-t border-border/60 pt-4">
        <app-ai-disclaimer />
      </div>
    </div>
  `,
})
export class AiDoctorMatcherComponent {
  private readonly ai = inject(AiAssistService);

  @Input({ required: true }) doctors!: Doctor[];
  @Input({ required: true }) specialities!: string[];
  @Input({ required: true }) countries!: string[];
  @Input({ required: true }) serviceTypes!: string[];

  @Output() filtersApplied = new EventEmitter<DoctorSearchFilters>();
  @Output() matchesReady = new EventEmitter<AiDoctorMatch[]>();

  query = '';
  readonly loading = signal(false);
  readonly chips = signal<AiFilterChip[]>([]);

  async runMatch(): Promise<void> {
    const text = this.query.trim();
    if (!text || this.loading()) return;

    this.loading.set(true);
    try {
      const result = await this.ai.matchDoctors(text, this.doctors, this.specialities, this.countries, this.serviceTypes);
      this.chips.set(result.chips);
      this.filtersApplied.emit(result.filters);
      this.matchesReady.emit(result.matches);
    } finally {
      this.loading.set(false);
    }
  }

  onChipRemove(key: keyof DoctorSearchFilters): void {
    const next = this.chips().filter((c) => c.key !== key);
    this.chips.set(next);
    const filters = next.reduce(
      (acc, chip) => ({ ...acc, [chip.key]: chip.value }),
      { name: '', speciality: '', country: '', city: '', serviceType: '' } as DoctorSearchFilters
    );
    this.filtersApplied.emit(filters);
  }
}
