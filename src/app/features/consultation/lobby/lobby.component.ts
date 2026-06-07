import { Component, inject, Input, OnDestroy, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ConsultationSessionService } from '../../../core/services/consultation-session.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { Booking, Document } from '../../../core/models';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-consultation-lobby',
  standalone: true,
  imports: [RouterLink, IconComponent],
  template: `
    @if (booking) {
      <main class="flex flex-1 flex-col lg:flex-row">
        <section class="flex flex-1 flex-col justify-center p-6 sm:p-10">
          <div class="mx-auto w-full max-w-lg">
            <span class="ui-consult-badge-live">
              <span class="h-2 w-2 animate-pulse rounded-full bg-danger"></span>
              Waiting room
            </span>

            <h1 class="mt-4 text-2xl font-semibold sm:text-3xl">
              @if (isDoctor()) {
                Prepare for your consultation with {{ booking.patientName }}
              } @else {
                Your consultation with {{ booking.doctorName }}
              }
            </h1>
            <p class="ui-consult-muted mt-2 text-sm">{{ formatSlot() }}</p>

            <div class="ui-consult-panel mt-8 p-5">
              <div class="flex items-center gap-4">
                <div class="flex h-14 w-14 items-center justify-center rounded-full bg-brand-600/20 text-brand-300">
                  <app-icon name="clock" [size]="28" />
                </div>
                <div>
                  <p class="text-sm font-medium">Session opens in</p>
                  <p class="text-2xl font-semibold tabular-nums">{{ countdown() }}</p>
                  <p class="ui-consult-muted text-xs">Room available 10 minutes before scheduled time</p>
                </div>
              </div>
            </div>

            <div class="mt-6 space-y-3">
              <p class="text-sm font-medium">Device check</p>
              <div class="ui-consult-check-row">
                <span class="flex items-center gap-2 text-sm">
                  <app-icon name="video" [size]="16" className="ui-consult-muted" />
                  Camera
                </span>
                <button type="button" class="text-sm font-medium" [class.text-success]="cameraOk()" [class.text-warning]="!cameraOk()" (click)="cameraOk.set(!cameraOk())">
                  {{ cameraOk() ? 'Ready' : 'Check again' }}
                </button>
              </div>
              <div class="ui-consult-check-row">
                <span class="flex items-center gap-2 text-sm">
                  <app-icon name="mic" [size]="16" className="ui-consult-muted" />
                  Microphone
                </span>
                <button type="button" class="text-sm font-medium" [class.text-success]="micOk()" [class.text-warning]="!micOk()" (click)="micOk.set(!micOk())">
                  {{ micOk() ? 'Ready' : 'Check again' }}
                </button>
              </div>
              <div class="ui-consult-check-row">
                <span class="flex items-center gap-2 text-sm">
                  <app-icon name="shield" [size]="16" className="ui-consult-muted" />
                  Connection
                </span>
                <span class="text-sm font-medium text-success">Stable</span>
              </div>
            </div>

            <div class="mt-8 flex flex-wrap gap-3">
              <a [routerLink]="['/consultation', bookingId, 'room']" class="ui-btn-primary inline-flex">
                <app-icon name="video" [size]="16" /> Join consultation
              </a>
              <button type="button" class="ui-btn-secondary" (click)="exitPortal()">Cancel</button>
            </div>

            @if (!isDoctor()) {
              <ul class="ui-consult-muted mt-6 space-y-2 text-xs">
                <li class="flex items-start gap-2">
                  <app-icon name="check" [size]="14" className="mt-0.5 text-brand-400" />
                  Find a quiet, well-lit space for your video call
                </li>
                <li class="flex items-start gap-2">
                  <app-icon name="check" [size]="14" className="mt-0.5 text-brand-400" />
                  Have your uploaded reports ready to discuss
                </li>
                <li class="flex items-start gap-2">
                  <app-icon name="check" [size]="14" className="mt-0.5 text-brand-400" />
                  Session is recorded and stored securely for 90 days
                </li>
              </ul>
            }
          </div>
        </section>

        <aside class="ui-consult-panel m-4 flex w-auto flex-col lg:m-6 lg:w-[22rem] lg:shrink-0 xl:w-96">
          <div class="border-b border-consult-border px-5 py-4">
            @if (isDoctor()) {
              <h2 class="font-semibold">Patient context</h2>
              <p class="ui-consult-muted text-xs">Review before joining</p>
            } @else {
              <h2 class="font-semibold">Consultation details</h2>
              <p class="ui-consult-muted text-xs">Your booking summary</p>
            }
          </div>

          <div class="flex-1 space-y-4 overflow-y-auto p-5">
            @if (isDoctor()) {
              @if (booking.problemSummary) {
                <div>
                  <p class="ui-consult-muted text-xs font-medium uppercase tracking-wide">Problem summary</p>
                  <p class="mt-2 text-sm leading-relaxed">{{ booking.problemSummary }}</p>
                </div>
              }
              <div>
                <p class="ui-consult-muted text-xs font-medium uppercase tracking-wide">Consultation type</p>
                <p class="mt-1 text-sm font-medium">{{ formatType(booking.type) }}</p>
              </div>
              @if (documents.length) {
                <div>
                  <p class="ui-consult-muted text-xs font-medium uppercase tracking-wide">Shared documents</p>
                  <ul class="mt-2 space-y-2">
                    @for (doc of documents; track doc.id) {
                      <li class="ui-consult-surface flex items-start gap-3 p-3">
                        <app-icon name="file-text" [size]="16" className="ui-consult-muted mt-0.5 shrink-0" />
                        <div class="min-w-0">
                          <p class="truncate text-sm font-medium">{{ doc.title }}</p>
                          <p class="ui-consult-muted truncate text-xs">{{ doc.fileName }}</p>
                        </div>
                      </li>
                    }
                  </ul>
                </div>
              }
            } @else {
              <div class="flex items-center gap-3">
                <img [src]="doctorAvatar" class="h-12 w-12 rounded-full ring-2 ring-brand-500/30" alt="" />
                <div>
                  <p class="font-medium">{{ booking.doctorName }}</p>
                  <p class="ui-consult-muted text-sm">{{ doctorSpeciality }}</p>
                </div>
              </div>
              <div class="ui-consult-surface p-4 text-sm">
                <div class="flex justify-between">
                  <span class="ui-consult-muted">Type</span>
                  <span>{{ formatType(booking.type) }}</span>
                </div>
                <div class="mt-2 flex justify-between">
                  <span class="ui-consult-muted">Duration</span>
                  <span>30 minutes</span>
                </div>
                <div class="mt-2 flex justify-between">
                  <span class="ui-consult-muted">Fee paid</span>
                  <span>{{ booking.currency }} {{ booking.amount }}</span>
                </div>
              </div>
              @if (documents.length) {
                <div>
                  <p class="ui-consult-muted text-xs font-medium uppercase tracking-wide">Your uploads</p>
                  <ul class="mt-2 space-y-2">
                    @for (doc of documents; track doc.id) {
                      <li class="flex items-center gap-2 text-sm">
                        <app-icon name="check" [size]="14" className="text-brand-400" />
                        {{ doc.title }}
                      </li>
                    }
                  </ul>
                </div>
              }
            }
          </div>
        </aside>
      </main>
    }
  `,
})
export class ConsultationLobbyComponent implements OnInit, OnDestroy {
  @Input({ required: true }) bookingId!: string;

  private readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);
  private readonly session = inject(ConsultationSessionService);
  private readonly router = inject(Router);

  booking?: Booking;
  documents: Document[] = [];
  doctorAvatar = 'https://i.pravatar.cc/150?u=doc1';
  doctorSpeciality = 'Medical Oncology';

  readonly countdown = signal('04:32');
  readonly cameraOk = signal(true);
  readonly micOk = signal(true);

  private timer?: ReturnType<typeof setInterval>;
  private remainingSecs = 272;

  ngOnInit(): void {
    this.session.reset();
    this.booking = this.mock.getBookingById(this.bookingId);
    if (!this.booking) return;

    this.documents = this.mock.documents.filter((d) => d.bookingId === this.booking!.id);
    const doctor = this.mock.getDoctorById(this.booking.doctorId);
    if (doctor) {
      this.doctorAvatar = doctor.avatar ?? this.doctorAvatar;
      this.doctorSpeciality = doctor.speciality;
    }

    this.timer = setInterval(() => {
      this.remainingSecs = Math.max(0, this.remainingSecs - 1);
      const m = Math.floor(this.remainingSecs / 60);
      const s = this.remainingSecs % 60;
      this.countdown.set(`${m}:${s.toString().padStart(2, '0')}`);
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  isDoctor(): boolean {
    return this.auth.role() === 'doctor';
  }

  formatSlot(): string {
    if (!this.booking) return '';
    const date = new Date(`${this.booking.date}T${this.booking.time}`).toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
    return `${date} at ${this.booking.time}`;
  }

  formatType(type: Booking['type']): string {
    return ({ first_visit: 'First Visit', follow_up: 'Follow-up', mdt: 'MDT Consultation' })[type] ?? type;
  }

  exitPortal(): void {
    this.router.navigate([this.auth.portalRoute()]);
  }
}
