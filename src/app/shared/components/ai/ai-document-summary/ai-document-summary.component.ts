import { Component, EventEmitter, Input, Output, inject, signal, OnChanges, SimpleChanges } from '@angular/core';
import { AiAssistService } from '../../../../core/services/ai-assist.service';
import { AiDocumentSummary } from '../../../../core/models/ai.models';
import { IconComponent } from '../../icon/icon.component';
import { AiDisclaimerComponent } from '../ai-disclaimer/ai-disclaimer.component';
import { AiSkeletonComponent } from '../ai-skeleton/ai-skeleton.component';

@Component({
  selector: 'app-ai-document-summary',
  standalone: true,
  imports: [IconComponent, AiDisclaimerComponent, AiSkeletonComponent],
  template: `
    @if (canGenerate) {
      <div class="ui-ai-insight-card">
        <div class="ui-ai-panel-header">
          <app-icon name="sparkles" [size]="16" className="ui-icon-accent" />
          <span class="ui-ai-panel-title">AI Document Summary</span>
        </div>

        @if (state() === 'idle') {
          <p class="mt-2 text-sm text-content-muted">
            Generate a quick overview from your problem summary and uploaded files.
          </p>
          <button type="button" class="ui-btn-ghost mt-3 text-brand-600" (click)="generate()">
            <app-icon name="sparkles" [size]="14" />
            Generate summary
          </button>
        }

        @if (state() === 'loading') {
          <div class="mt-4">
            <app-ai-skeleton />
          </div>
        }

        @if (state() === 'ready' && summary()) {
          <p class="mt-3 text-sm text-content-secondary">{{ summary()!.summary }}</p>
          @if (summary()!.findings.length) {
            <ul class="ui-ai-insight-list">
              @for (item of summary()!.findings; track item) {
                <li class="ui-ai-insight-item">
                  <app-icon name="check" [size]="14" className="mt-0.5 shrink-0 text-brand-600" />
                  <span>{{ item }}</span>
                </li>
              }
            </ul>
          }
          <div class="mt-4 flex flex-wrap gap-2">
            <button type="button" class="ui-btn-secondary text-xs" (click)="generate()">
              <app-icon name="rotate-ccw" [size]="12" /> Regenerate
            </button>
          </div>
        }

        <div class="mt-4 border-t border-border/60 pt-4">
          <app-ai-disclaimer />
        </div>
      </div>
    }
  `,
})
export class AiDocumentSummaryComponent implements OnChanges {
  private readonly ai = inject(AiAssistService);

  @Input() problemSummary = '';
  @Input() fileNames: string[] = [];
  @Output() summaryReady = new EventEmitter<AiDocumentSummary>();

  readonly state = signal<'idle' | 'loading' | 'ready'>('idle');
  readonly summary = signal<AiDocumentSummary | null>(null);

  get canGenerate(): boolean {
    return Boolean(this.problemSummary.trim() || this.fileNames.length);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['problemSummary'] || changes['fileNames']) {
      this.state.set('idle');
      this.summary.set(null);
    }
  }

  async generate(): Promise<void> {
    if (!this.canGenerate || this.state() === 'loading') return;
    this.state.set('loading');
    const result = await this.ai.summarizeDocuments(this.problemSummary, this.fileNames);
    this.summary.set(result);
    this.state.set('ready');
    this.summaryReady.emit(result);
  }
}
