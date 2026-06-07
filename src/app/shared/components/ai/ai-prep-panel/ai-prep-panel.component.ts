import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { AiAssistService } from '../../../../core/services/ai-assist.service';
import { Booking } from '../../../../core/models';
import { AiDoctorBrief, AiPatientPrep } from '../../../../core/models/ai.models';
import { TabsComponent } from '../../tabs/tabs.component';
import { IconComponent } from '../../icon/icon.component';
import { AiDisclaimerComponent } from '../ai-disclaimer/ai-disclaimer.component';
import { AiSkeletonComponent } from '../ai-skeleton/ai-skeleton.component';

@Component({
  selector: 'app-ai-prep-panel',
  standalone: true,
  imports: [TabsComponent, IconComponent, AiDisclaimerComponent, AiSkeletonComponent],
  template: `
    <div class="ui-ai-insight-card">
      <div class="ui-ai-panel-header">
        <app-icon name="sparkles" [size]="16" className="ui-icon-accent" />
        <span class="ui-ai-panel-title">{{ mode === 'patient' ? 'Prepare for your visit' : 'AI Patient Brief' }}</span>
      </div>

      @if (mode === 'patient') {
        <app-tabs class="mt-4 block" [tabs]="patientTabs" [active]="activeTab()" (tabChange)="activeTab.set($event)" />
      }

      @if (loading()) {
        <div class="mt-4">
          <app-ai-skeleton [lines]="['full', 'full', 'short', 'full']" />
        </div>
      } @else if (mode === 'patient' && prep()) {
        <div class="ui-ai-tab-content">
          @if (activeTab() === 'checklist') {
            <ul class="ui-ai-insight-list-flush">
              @for (item of prep()!.checklist; track item) {
                <li class="ui-ai-prep-check">
                  <app-icon name="check" [size]="14" className="mt-0.5 shrink-0 text-brand-600" />
                  <span>{{ item }}</span>
                </li>
              }
            </ul>
          }
          @if (activeTab() === 'questions') {
            <ul class="ui-ai-insight-list-flush">
              @for (item of prep()!.questions; track item) {
                <li class="ui-ai-insight-item">
                  <app-icon name="circle-help" [size]="14" className="mt-0.5 shrink-0 text-brand-600" />
                  <span>{{ item }}</span>
                </li>
              }
            </ul>
          }
        </div>
      } @else if (mode === 'doctor' && brief()) {
        <div class="ui-ai-tab-content">
        <p class="text-sm text-content-secondary">{{ brief()!.overview }}</p>
        <ul class="ui-ai-insight-list">
          @for (point of brief()!.keyPoints; track point) {
            <li class="ui-ai-insight-item">
              <app-icon name="clipboard-list" [size]="14" className="mt-0.5 shrink-0 text-brand-600" />
              <span>{{ point }}</span>
            </li>
          }
        </ul>
        @if (brief()!.documentFindings.length) {
          <p class="mt-4 text-xs font-medium uppercase tracking-wide text-content-muted">From documents</p>
          <ul class="ui-ai-insight-list">
            @for (finding of brief()!.documentFindings; track finding) {
              <li class="ui-ai-insight-item">
                <app-icon name="file-text" [size]="14" className="mt-0.5 shrink-0 text-content-muted" />
                <span>{{ finding }}</span>
              </li>
            }
          </ul>
        }
        </div>
      }

      <div class="mt-4 border-t border-border/60 pt-4">
        <app-ai-disclaimer />
      </div>
    </div>
  `,
})
export class AiPrepPanelComponent implements OnInit {
  private readonly ai = inject(AiAssistService);

  @Input({ required: true }) mode!: 'patient' | 'doctor';
  @Input({ required: true }) booking!: Booking;
  @Input() fileNames: string[] = [];

  readonly loading = signal(true);
  readonly activeTab = signal('checklist');
  readonly prep = signal<AiPatientPrep | null>(null);
  readonly brief = signal<AiDoctorBrief | null>(null);

  readonly patientTabs = [
    { id: 'checklist', label: 'Checklist', icon: 'clipboard-list' },
    { id: 'questions', label: 'Questions', icon: 'circle-help' },
  ];

  ngOnInit(): void {
    void this.load();
  }

  private async load(): Promise<void> {
    this.loading.set(true);
    if (this.mode === 'patient') {
      this.prep.set(await this.ai.buildPatientPrep(this.booking.problemSummary ?? '', this.booking.doctorName));
    } else {
      this.brief.set(await this.ai.buildDoctorBrief(this.booking, this.fileNames));
    }
    this.loading.set(false);
  }
}
