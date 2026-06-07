import { Component, inject, Input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ConsultationSessionService } from '../../../core/services/consultation-session.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { Booking } from '../../../core/models';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';

@Component({
  selector: 'app-consultation-complete',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, IconComponent, ModalComponent],
  template: `
    @if (booking) {
      <main class="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div class="w-full max-w-2xl">
          <div class="text-center">
            <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-600/20 text-brand-300">
              <app-icon name="check" [size]="32" />
            </div>
            <h1 class="mt-6 text-2xl font-semibold sm:text-3xl">Consultation complete</h1>
            <p class="ui-consult-muted mt-2 text-sm">
              Session with {{ isDoctor() ? booking.patientName : booking.doctorName }} has ended successfully.
            </p>
          </div>

          <div class="ui-consult-panel mt-8 divide-y divide-consult-border">
            <div class="grid gap-4 p-5 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-consult-border">
              <div class="text-center sm:px-4">
                <p class="ui-consult-muted text-xs uppercase tracking-wide">Duration</p>
                <p class="mt-1 text-lg font-semibold tabular-nums">{{ session.sessionDuration() }}</p>
              </div>
              <div class="text-center sm:px-4">
                <p class="ui-consult-muted text-xs uppercase tracking-wide">Recording</p>
                <p class="mt-1 flex items-center justify-center gap-1.5 text-sm font-medium text-success">
                  <app-icon name="check" [size]="14" /> Saved securely
                </p>
              </div>
              <div class="text-center sm:px-4">
                <p class="ui-consult-muted text-xs uppercase tracking-wide">Available until</p>
                <p class="mt-1 text-sm font-medium">{{ recordingExpiry }}</p>
              </div>
            </div>

            <div class="p-5">
              <h2 class="text-sm font-semibold">Session summary</h2>
              <dl class="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt class="ui-consult-muted">Date</dt>
                  <dd class="mt-0.5 font-medium">{{ formatDate(booking.date) }}</dd>
                </div>
                <div>
                  <dt class="ui-consult-muted">Time</dt>
                  <dd class="mt-0.5 font-medium">{{ booking.time }} – {{ booking.endTime }}</dd>
                </div>
                <div>
                  <dt class="ui-consult-muted">Type</dt>
                  <dd class="mt-0.5 font-medium">{{ formatType(booking.type) }}</dd>
                </div>
                <div>
                  <dt class="ui-consult-muted">Reference</dt>
                  <dd class="mt-0.5 font-medium uppercase">{{ booking.id }}</dd>
                </div>
              </dl>
            </div>

            @if (session.savedNotes().length) {
              <div class="p-5">
                <h2 class="text-sm font-semibold">Consultation notes</h2>
                <ul class="ui-consult-muted mt-2 space-y-1 text-sm">
                  @for (note of session.savedNotes(); track $index) {
                    <li class="flex gap-2">
                      <span class="text-brand-400">·</span>
                      {{ note }}
                    </li>
                  }
                </ul>
                @if (!isDoctor()) {
                  <p class="ui-consult-muted mt-2 text-xs">Notes are append-only and shared with your care record.</p>
                }
              </div>
            }

            <div class="ui-consult-surface mx-5 mb-5 flex items-start gap-3 p-4">
              <app-icon name="video" [size]="20" className="mt-0.5 shrink-0 text-brand-400" />
              <div>
                <p class="text-sm font-medium">Recording processing</p>
                <p class="ui-consult-muted mt-1 text-xs">
                  Your session recording will appear in Recordings within a few minutes. Access is limited to you,
                  {{ isDoctor() ? 'the patient' : 'your doctor' }}, and platform administrators for 90 days.
                </p>
              </div>
            </div>
          </div>

          <div class="mt-8 flex flex-wrap justify-center gap-3">
            @if (isDoctor()) {
              <a [routerLink]="['/doctor/bookings', booking.id]" class="ui-btn-primary inline-flex">View booking</a>
              <a [routerLink]="['/doctor/patients', booking.patientId]" class="ui-btn-secondary inline-flex">Patient profile</a>
              <a routerLink="/doctor/recordings" class="ui-btn-secondary inline-flex">Recordings</a>
            } @else {
              <a [routerLink]="['/patient/appointments', booking.id]" class="ui-btn-primary inline-flex">View appointment</a>
              <button type="button" class="ui-btn-secondary inline-flex" (click)="showReviewModal.set(true)">
                <app-icon name="star" [size]="16" /> Rate consultation
              </button>
              <a routerLink="/patient/appointments" class="ui-btn-secondary inline-flex">All appointments</a>
            }
          </div>
        </div>
      </main>

      <app-modal
        [open]="showReviewModal()"
        title="Rate your consultation"
        confirmLabel="Submit review"
        (close)="showReviewModal.set(false)"
        (confirm)="submitReview()"
      >
        <form [formGroup]="reviewForm" class="space-y-4">
          <p class="text-sm text-content-secondary">
            Share feedback about your session with {{ booking.doctorName }}. Reviews are moderated before publishing.
          </p>
          <div>
            <label class="ui-label">Rating</label>
            <div class="mt-2 flex gap-1">
              @for (star of [1, 2, 3, 4, 5]; track star) {
                <button type="button" class="p-1" (click)="reviewForm.patchValue({ rating: star })">
                  <app-icon
                    name="star"
                    [size]="24"
                    [className]="star <= (reviewForm.value.rating ?? 0) ? 'text-warning fill-warning' : 'text-content-muted'"
                  />
                </button>
              }
            </div>
          </div>
          <div>
            <label class="ui-label">Your feedback</label>
            <textarea
              class="ui-input mt-1 min-h-[100px]"
              formControlName="comment"
              placeholder="How was your consultation experience?"
            ></textarea>
          </div>
        </form>
      </app-modal>
    }
  `,
})
export class ConsultationCompleteComponent implements OnInit {
  @Input({ required: true }) bookingId!: string;

  private readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);
  readonly session = inject(ConsultationSessionService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  booking?: Booking;
  recordingExpiry = '';

  readonly showReviewModal = signal(false);

  readonly reviewForm = this.fb.group({
    rating: [5, Validators.required],
    comment: ['', [Validators.required, Validators.minLength(10)]],
  });

  ngOnInit(): void {
    this.booking = this.mock.getBookingById(this.bookingId);
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 90);
    this.recordingExpiry = expiry.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  isDoctor(): boolean {
    return this.auth.role() === 'doctor';
  }

  formatDate(date: string): string {
    return new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  formatType(type: Booking['type']): string {
    return ({ first_visit: 'First Visit', follow_up: 'Follow-up', mdt: 'MDT Consultation' })[type] ?? type;
  }

  submitReview(): void {
    if (this.reviewForm.invalid) {
      this.toast.error('Please add a rating and at least 10 characters of feedback.');
      return;
    }
    this.showReviewModal.set(false);
    this.toast.success('Thank you! Your review has been submitted for moderation.');
    this.router.navigate(['/patient/reviews']);
  }
}
