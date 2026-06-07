import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { AiAssistService } from '../../../../core/services/ai-assist.service';
import { Booking } from '../../../../core/models';
import { AiCopilotContent } from '../../../../core/models/ai.models';
import { IconComponent } from '../../icon/icon.component';
import { AiDisclaimerComponent } from '../ai-disclaimer/ai-disclaimer.component';
import { AiSkeletonComponent } from '../ai-skeleton/ai-skeleton.component';

type CopilotTab = 'brief' | 'notes' | 'followups';

@Component({
  selector: 'app-ai-copilot-panel',
  standalone: true,
  imports: [IconComponent, AiDisclaimerComponent, AiSkeletonComponent],
  template: `
    <div class="flex flex-1 flex-col">
      <div class="flex border-b border-consult-border">
        @for (tab of tabs; track tab.id) {
          <button
            type="button"
            class="ui-consult-tab"
            [class.ui-consult-tab-active]="activeTab() === tab.id"
            (click)="activeTab.set(tab.id)"
          >
            {{ tab.label }}
          </button>
        }
      </div>

      <div class="flex-1 overflow-y-auto p-4">
        @if (loading()) {
          <app-ai-skeleton [lines]="['full', 'full', 'short']" />
        } @else if (content()) {
          @if (activeTab() === 'brief') {
            <div class="ui-consult-ai-block ui-consult-muted">{{ content()!.brief }}</div>
          }
          @if (activeTab() === 'notes') {
            <div class="ui-consult-ai-block whitespace-pre-line">{{ content()!.suggestedNotes }}</div>
            <button type="button" class="ui-btn-primary mt-4 w-full text-sm" (click)="acceptNotes()">
              <app-icon name="check" [size]="14" />
              Accept into notes
            </button>
          }
          @if (activeTab() === 'followups') {
            <ul class="space-y-3">
              @for (item of content()!.followUps; track item) {
                <li class="ui-consult-ai-block flex gap-2">
                  <app-icon name="circle-help" [size]="14" className="mt-0.5 shrink-0 text-brand-400" />
                  <span>{{ item }}</span>
                </li>
              }
            </ul>
          }
        }
      </div>

      <div class="border-t border-consult-border p-3">
        <app-ai-disclaimer />
      </div>
    </div>
  `,
})
export class AiCopilotPanelComponent implements OnInit {
  private readonly ai = inject(AiAssistService);

  @Input({ required: true }) booking!: Booking;
  @Input() fileNames: string[] = [];

  @Output() acceptNote = new EventEmitter<string>();

  readonly loading = signal(true);
  readonly activeTab = signal<CopilotTab>('brief');
  readonly content = signal<AiCopilotContent | null>(null);

  readonly tabs: { id: CopilotTab; label: string }[] = [
    { id: 'brief', label: 'Brief' },
    { id: 'notes', label: 'Notes' },
    { id: 'followups', label: 'Follow-ups' },
  ];

  ngOnInit(): void {
    void this.load();
  }

  acceptNotes(): void {
    const notes = this.content()?.suggestedNotes;
    if (notes) {
      this.acceptNote.emit(notes);
    }
  }

  private async load(): Promise<void> {
    this.loading.set(true);
    this.content.set(await this.ai.buildCopilot(this.booking, this.fileNames));
    this.loading.set(false);
  }
}
