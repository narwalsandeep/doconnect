import { Component, inject, Input, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgClass } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ConsultationSessionService } from '../../../core/services/consultation-session.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { Booking } from '../../../core/models';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { AiCopilotPanelComponent } from '../../../shared/components/ai/ai-copilot-panel/ai-copilot-panel.component';

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
  isSelf: boolean;
}

@Component({
  selector: 'app-consultation-room',
  standalone: true,
  imports: [FormsModule, NgClass, IconComponent, ModalComponent, AiCopilotPanelComponent],
  template: `
    @if (booking) {
      <div class="flex min-h-0 flex-1 flex-col">
        <div class="flex flex-1 flex-col xl:flex-row">
          <section class="relative flex flex-1 flex-col p-4 sm:p-6">
            <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-3">
                <span class="ui-consult-badge-live">
                  <span class="h-2 w-2 animate-pulse rounded-full bg-danger"></span>
                  Live
                </span>
                <span
                  class="rounded-full px-3 py-1 text-sm tabular-nums"
                  [ngClass]="remaining() <= 600 ? 'bg-warning/20 text-warning' : 'ui-consult-panel'"
                >
                  {{ formatTime(remaining()) }}
                </span>
              </div>
              <p class="ui-consult-muted text-xs">Recording in progress · 90-day retention</p>
            </div>

            @if (!audioOnly()) {
              <div class="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
                <div class="ui-consult-video-tile">
                  <img [src]="doctorAvatar" class="h-full w-full object-cover opacity-90" alt="" />
                  <span class="absolute bottom-3 left-3 rounded bg-black/60 px-2 py-1 text-xs">{{ booking.doctorName }}</span>
                  @if (videoOff() && isDoctor()) {
                    <div class="absolute inset-0 flex items-center justify-center bg-slate-900/80">
                      <app-icon name="video-off" [size]="32" className="ui-consult-muted" />
                    </div>
                  }
                  <span class="absolute right-3 top-3 h-3 w-3 rounded-full bg-success"></span>
                </div>
                <div class="ui-consult-video-tile">
                  <img [src]="patientAvatar" class="h-full w-full object-cover opacity-90" alt="" />
                  <span class="absolute bottom-3 left-3 rounded bg-black/60 px-2 py-1 text-xs">{{ booking.patientName }}</span>
                  @if (videoOff() && !isDoctor()) {
                    <div class="absolute inset-0 flex items-center justify-center bg-slate-900/80">
                      <app-icon name="video-off" [size]="32" className="ui-consult-muted" />
                    </div>
                  }
                </div>
              </div>
            } @else {
              <div class="flex flex-1 flex-col items-center justify-center ui-consult-surface py-16">
                <div class="flex h-20 w-20 items-center justify-center rounded-full bg-brand-600/20 text-brand-300">
                  <app-icon name="mic" [size]="36" />
                </div>
                <p class="mt-4 font-medium">Audio-only mode</p>
                <p class="ui-consult-muted mt-1 text-sm">Video is off — voice consultation active</p>
              </div>
            }

            @if (showAlert()) {
              <div class="absolute bottom-24 left-1/2 z-10 max-w-md -translate-x-1/2 rounded-card bg-warning px-5 py-3 text-sm font-medium text-slate-900 shadow-elevated">
                {{ alertMessage() }}
              </div>
            }

            <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                class="ui-consult-control"
                [class.ui-consult-control-active]="muted()"
                (click)="muted.set(!muted())"
                [title]="muted() ? 'Unmute' : 'Mute'"
              >
                <app-icon [name]="muted() ? 'mic-off' : 'mic'" [size]="18" />
              </button>
              <button
                type="button"
                class="ui-consult-control"
                [class.ui-consult-control-active]="videoOff()"
                (click)="videoOff.set(!videoOff())"
                [title]="videoOff() ? 'Turn on camera' : 'Turn off camera'"
              >
                <app-icon [name]="videoOff() ? 'video-off' : 'video'" [size]="18" />
              </button>
              <button type="button" class="ui-consult-control" (click)="shareScreen()" title="Share screen">
                <app-icon name="monitor" [size]="18" />
              </button>
              <button
                type="button"
                class="ui-consult-control"
                [class.ui-consult-control-active]="sidePanel() === 'chat'"
                (click)="togglePanel('chat')"
                title="Chat"
              >
                <app-icon name="message-square" [size]="18" />
              </button>
              @if (isDoctor()) {
                <button
                  type="button"
                  class="ui-consult-control"
                  [class.ui-consult-control-active]="sidePanel() === 'copilot'"
                  (click)="togglePanel('copilot')"
                  title="AI Copilot"
                >
                  <app-icon name="sparkles" [size]="18" />
                </button>
              }
              <button type="button" class="ui-consult-control" (click)="toggleAudioOnly()" [title]="audioOnly() ? 'Enable video' : 'Audio only'">
                <app-icon name="phone" [size]="18" />
              </button>
              <button type="button" class="ui-consult-control ui-consult-control-danger" (click)="showEndModal.set(true)" title="End session">
                <app-icon name="phone-off" [size]="18" />
              </button>
            </div>
          </section>

          @if (sidePanel()) {
            <aside class="ui-consult-panel flex min-h-0 w-full flex-col border-t xl:w-80 xl:shrink-0 xl:border-l xl:border-t-0">
              <div class="flex border-b border-consult-border">
                @if (sidePanel() === 'chat') {
                  <span class="ui-consult-tab ui-consult-tab-active flex-1 text-center">Chat</span>
                }
                @if (sidePanel() === 'copilot') {
                  <span class="ui-consult-tab ui-consult-tab-active flex-1 text-center">AI Copilot</span>
                }
                <button type="button" class="ui-consult-muted shrink-0 px-4 py-3 text-sm" (click)="sidePanel.set(null)">
                  <app-icon name="x" [size]="16" />
                </button>
              </div>

              @if (sidePanel() === 'copilot' && booking) {
                <app-ai-copilot-panel
                  [booking]="booking"
                  [fileNames]="documentNames"
                  (acceptNote)="onAcceptCopilotNote($event)"
                />
              }

              @if (sidePanel() === 'chat') {
                <div class="flex flex-1 flex-col">
                  <div class="flex-1 space-y-3 overflow-y-auto p-4">
                    @for (msg of chatMessages; track msg.id) {
                      <div [class.text-right]="msg.isSelf">
                        <p class="ui-consult-muted text-[10px]">{{ msg.sender }} · {{ msg.time }}</p>
                        <p
                          class="mt-0.5 inline-block max-w-[85%] rounded-button px-3 py-2 text-sm"
                          [class.ui-consult-chat-bubble-self]="msg.isSelf"
                          [class.ui-consult-surface]="!msg.isSelf"
                        >
                          {{ msg.text }}
                        </p>
                      </div>
                    }
                  </div>
                  <div class="border-t border-consult-border p-3">
                    <div class="flex gap-2">
                      <input type="text" class="ui-consult-input flex-1" placeholder="Type a message..." [(ngModel)]="chatDraft" (keyup.enter)="sendChat()" />
                      <button type="button" class="ui-btn-primary shrink-0 px-3" (click)="sendChat()">Send</button>
                    </div>
                  </div>
                </div>
              }
            </aside>
          }
        </div>

        @if (isDoctor()) {
          <footer class="border-t border-consult-border p-4">
            <div class="mx-auto flex max-w-4xl flex-col gap-3 sm:flex-row">
              <textarea
                class="ui-consult-input min-h-[4.5rem] flex-1"
                rows="2"
                placeholder="Add consultation notes (append-only)..."
                [(ngModel)]="noteDraft"
              ></textarea>
              <button type="button" class="ui-btn-primary shrink-0 self-end sm:self-auto" (click)="saveNotes()">Save note</button>
            </div>
            @if (session.savedNotes().length) {
              <ul class="ui-consult-muted mx-auto mt-2 max-w-4xl space-y-1 text-xs">
                @for (note of session.savedNotes(); track $index) {
                  <li>· {{ note }}</li>
                }
              </ul>
            }
          </footer>
        }
      </div>

      <app-modal
        [open]="showEndModal()"
        title="End consultation?"
        confirmLabel="End session"
        (close)="showEndModal.set(false)"
        (confirm)="endSession()"
      >
        <p class="text-content-secondary">
          The session will stop recording and both participants will be redirected to the summary screen.
        </p>
      </app-modal>
    }
  `,
})
export class ConsultationRoomComponent implements OnInit, OnDestroy {
  @Input({ required: true }) bookingId!: string;

  readonly session = inject(ConsultationSessionService);
  readonly toast = inject(ToastService);
  private readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  booking?: Booking;
  doctorAvatar = 'https://i.pravatar.cc/150?u=doc1';
  patientAvatar = 'https://i.pravatar.cc/150?u=pat1';

  readonly remaining = signal(1800);
  readonly audioOnly = signal(false);
  readonly muted = signal(false);
  readonly videoOff = signal(false);
  readonly showAlert = signal(false);
  readonly alertMessage = signal('');
  readonly sidePanel = signal<'chat' | 'copilot' | null>(null);
  documentNames: string[] = [];
  readonly showEndModal = signal(false);

  noteDraft = '';
  chatDraft = '';
  chatMessages: ChatMessage[] = [];

  private timer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.booking = this.mock.getBookingById(this.bookingId);
    if (!this.booking) return;

    this.session.startSession();

    const doctor = this.mock.getDoctorById(this.booking.doctorId);
    const patient = this.mock.getPatientById(this.booking.patientId);
    if (doctor?.avatar) this.doctorAvatar = doctor.avatar;
    if (patient?.avatar) this.patientAvatar = patient.avatar;

    this.documentNames = this.mock.documents
      .filter((d) => d.bookingId === this.booking!.id)
      .map((d) => d.fileName);

    this.chatMessages = [
      {
        id: '1',
        sender: this.booking.doctorName,
        text: 'Good morning. Can you hear me clearly?',
        time: '10:00',
        isSelf: this.isDoctor(),
      },
      {
        id: '2',
        sender: this.booking.patientName,
        text: 'Yes, audio and video are working fine on my end.',
        time: '10:01',
        isSelf: !this.isDoctor(),
      },
    ];

    this.timer = setInterval(() => {
      this.remaining.update((v) => {
        const next = v - 1;
        if (next === 600) {
          this.alertMessage.set('10 minutes remaining in this consultation');
          this.showAlert.set(true);
          setTimeout(() => this.showAlert.set(false), 5000);
        }
        if (next === 300) {
          const wrapUp = this.isDoctor()
            ? '5 minutes remaining — review AI suggested notes before wrapping up'
            : '5 minutes remaining — please wrap up';
          this.alertMessage.set(wrapUp);
          this.showAlert.set(true);
        }
        return Math.max(0, next);
      });
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  isDoctor(): boolean {
    return this.auth.role() === 'doctor';
  }

  formatTime(secs: number): string {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  togglePanel(panel: 'chat' | 'copilot'): void {
    this.sidePanel.set(this.sidePanel() === panel ? null : panel);
  }

  onAcceptCopilotNote(notes: string): void {
    this.session.addNote(notes);
    this.toast.success('AI notes accepted into consultation record');
  }

  toggleAudioOnly(): void {
    this.audioOnly.update((v) => !v);
    this.toast.info(this.audioOnly() ? 'Switched to audio-only mode' : 'Video restored');
  }

  shareScreen(): void {
    this.toast.info('Screen share preview (demo)');
  }

  sendChat(): void {
    const text = this.chatDraft.trim();
    if (!text || !this.booking) return;
    const name = this.isDoctor() ? this.booking.doctorName : this.booking.patientName;
    this.chatMessages = [
      ...this.chatMessages,
      { id: `local-${Date.now()}`, sender: name, text, time: 'Now', isSelf: true },
    ];
    this.chatDraft = '';
  }

  saveNotes(): void {
    if (!this.noteDraft.trim()) return;
    this.session.addNote(this.noteDraft);
    this.noteDraft = '';
    this.toast.success('Note saved (append-only)');
  }

  endSession(): void {
    this.session.endSession();
    this.showEndModal.set(false);
    this.router.navigate(['/consultation', this.bookingId, 'complete']);
  }
}
