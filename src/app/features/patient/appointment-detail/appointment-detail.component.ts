import { Component, Input, OnDestroy, OnInit, inject, signal, computed } from '@angular/core';
import { PageContextService } from '../../../core/services/page-context.service';
import { RouterLink } from '@angular/router';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { Booking, Document, Recording, TimeSlot } from '../../../core/models';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { AiPrepPanelComponent } from '../../../shared/components/ai/ai-prep-panel/ai-prep-panel.component';

@Component({
  selector: 'app-appointment-detail',
  standalone: true,
  imports: [RouterLink, PageHeaderComponent, ModalComponent, IconComponent, AiPrepPanelComponent],
  template: `
    @if (booking) {
      <div class="ui-portal-page">
        <app-page-header
          [breadcrumbs]="[
            { label: 'Appointments', route: '/patient/appointments' },
            { label: 'Details' }
          ]"
        >
          @if (canJoin()) {
            <a [routerLink]="['/consultation', booking.id, 'lobby']" class="ui-btn-primary">
              <app-icon name="video" [size]="16" /> Join Consultation
            </a>
          }
        </app-page-header>

        <div class="ui-detail-grid">
          <div class="ui-stack-sections lg:col-span-2">
            <div class="ui-card ui-card-body">
              <div class="flex items-start justify-between">
                <h2 class="ui-section-title">Appointment Details</h2>
                <span [class]="statusBadge(booking.status)">{{ formatStatus(booking.status) }}</span>
              </div>
              <div class="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <p class="text-xs text-content-muted">Date & Time</p>
                  <p class="mt-1 font-medium text-content">{{ formatDate(booking.date) }}</p>
                  <p class="text-sm text-content-secondary">{{ booking.time }} – {{ booking.endTime }}</p>
                </div>
                <div>
                  <p class="text-xs text-content-muted">Consultation Type</p>
                  <p class="mt-1 font-medium text-content">{{ formatType(booking.type) }}</p>
                </div>
                <div>
                  <p class="text-xs text-content-muted">Doctor</p>
                  <p class="mt-1 font-medium text-content">{{ booking.doctorName }}</p>
                </div>
                <div>
                  <p class="text-xs text-content-muted">Payment</p>
                  <p class="mt-1 font-medium text-content">{{ booking.currency }} {{ booking.amount }}</p>
                  <span [class]="paymentBadge(booking.paymentStatus)">{{ formatPaymentStatus(booking.paymentStatus) }}</span>
                </div>
              </div>
              @if (booking.problemSummary) {
                <div class="mt-6 border-t border-border pt-4">
                  <p class="text-xs text-content-muted">Problem Summary</p>
                  <p class="mt-1 text-sm text-content-secondary">{{ booking.problemSummary }}</p>
                </div>
              }
              @if (booking.notes) {
                <div class="mt-4 border-t border-border pt-4">
                  <p class="text-xs text-content-muted">Doctor Notes</p>
                  <p class="mt-1 text-sm text-content-secondary">{{ booking.notes }}</p>
                </div>
              }
            </div>

            @if (showPrep()) {
              <app-ai-prep-panel mode="patient" [booking]="booking" [fileNames]="documentNames" />
            }

            @if (documents.length) {
              <div class="ui-card ui-card-body">
                <h3 class="ui-section-title">Uploaded Documents</h3>
                <ul class="mt-4 space-y-3">
                  @for (doc of documents; track doc.id) {
                    <li class="flex items-center justify-between rounded-button border border-border px-4 py-3">
                      <div class="flex items-center gap-3">
                        <app-icon name="file-text" [size]="18" className="text-content-muted" />
                        <div>
                          <p class="text-sm font-medium text-content">{{ doc.title }}</p>
                          <p class="text-xs text-content-muted">{{ doc.fileName }} · {{ doc.uploadedAt }}</p>
                        </div>
                      </div>
                      <button type="button" class="ui-btn-secondary text-xs" (click)="downloadDoc(doc)">Download</button>
                    </li>
                  }
                </ul>
              </div>
            }

            <div class="ui-card ui-card-body">
              <h3 class="ui-section-title">Refund Policy</h3>
              <ul class="mt-4 space-y-3 text-sm text-content-secondary">
                <li class="flex gap-2">
                  <app-icon name="check" [size]="16" className="mt-0.5 shrink-0 text-content-muted" />
                  Free cancellation up to 24 hours before your appointment — full refund within 5–7 business days.
                </li>
                <li class="flex gap-2">
                  <app-icon name="check" [size]="16" className="mt-0.5 shrink-0 text-content-muted" />
                  Cancellations within 24 hours may incur a 50% fee; no-shows are non-refundable.
                </li>
                <li class="flex gap-2">
                  <app-icon name="check" [size]="16" className="mt-0.5 shrink-0 text-content-muted" />
                  Refunds are returned to your original payment method.
                </li>
              </ul>
            </div>
          </div>

          <div class="ui-stack-sections">
            @if (canJoin()) {
              <div class="ui-card ui-card-body ring-1 ring-border bg-surface-secondary">
                <div class="flex items-center gap-2">
                  <app-icon name="video" [size]="18" />
                  <h3 class="font-semibold text-content">Ready to Join?</h3>
                </div>
                <p class="mt-2 text-sm text-content-muted">Your video consultation room is available 10 minutes before the scheduled time.</p>
                <a [routerLink]="['/consultation', booking.id, 'lobby']" class="ui-btn-primary mt-4 w-full">
                  <app-icon name="video" [size]="16" /> Join Video Call
                </a>
              </div>
            }

            @if (canReschedule()) {
              <div class="ui-card ui-card-body">
                <div class="flex items-center gap-2">
                  <app-icon name="rotate-ccw" [size]="18" />
                  <h3 class="font-semibold text-content">Reschedule</h3>
                </div>
                <p class="mt-2 text-sm text-content-muted">Pick a new time slot at least 24 hours before your appointment.</p>
                <button type="button" class="ui-btn-secondary mt-4 w-full" (click)="showRescheduleModal.set(true)">
                  <app-icon name="calendar" [size]="16" /> Reschedule Appointment
                </button>
              </div>
            }

            @if (recording) {
              <div class="ui-card ui-card-body">
                <h3 class="font-semibold text-content">Session Recording</h3>
                <p class="mt-2 text-sm text-content-muted">Available until {{ recording.expiresAt }}</p>
                <div class="mt-3 rounded-button bg-surface-secondary p-3 text-sm">
                  <p><span class="text-content-muted">Duration:</span> {{ recording.duration }}</p>
                  <p class="mt-1"><span class="text-content-muted">Date:</span> {{ recording.date }}</p>
                </div>
                <button type="button" class="ui-btn-secondary mt-4 w-full" (click)="playRecording()">
                  <app-icon name="play" [size]="16" /> Play Recording
                </button>
              </div>
            }

            @if (canCancel()) {
              <div class="ui-card ui-card-body">
                <h3 class="font-semibold text-content">Need to Cancel?</h3>
                <p class="mt-2 text-sm text-content-muted">Free cancellation up to 24 hours before your appointment.</p>
                <button type="button" class="ui-btn-danger mt-4 w-full" (click)="showCancelModal.set(true)">Cancel Appointment</button>
              </div>
            }
          </div>
        </div>

        <app-modal
          title="Cancel Appointment"
          [open]="showCancelModal()"
          confirmLabel="Yes, Cancel"
          (close)="showCancelModal.set(false)"
          (confirm)="cancelAppointment()"
        >
          <p class="text-sm text-content-secondary">
            Are you sure you want to cancel your appointment with {{ booking.doctorName }} on
            {{ formatDate(booking.date) }} at {{ booking.time }}?
          </p>
          <p class="mt-2 text-xs text-content-muted">Refunds are processed within 5–7 business days.</p>
        </app-modal>

        <app-modal
          title="Reschedule Appointment"
          [open]="showRescheduleModal()"
          confirmLabel="Confirm New Time"
          (close)="showRescheduleModal.set(false)"
          (confirm)="confirmReschedule()"
        >
          <p class="text-sm text-content-secondary">Select a new available slot for your consultation.</p>
          <div class="mt-4 flex gap-2 overflow-x-auto pb-2">
            @for (date of rescheduleDates(); track date) {
              <button
                type="button"
                class="ui-date-chip"
                [class.ui-date-chip-selected]="rescheduleDate() === date"
                (click)="rescheduleDate.set(date)"
              >
                {{ formatShortDate(date) }}
              </button>
            }
          </div>
          <div class="mt-4 grid grid-cols-3 gap-2">
            @for (slot of rescheduleSlots(); track slot.time) {
              <button
                type="button"
                class="ui-slot-btn"
                [class.ui-slot-btn-selected]="rescheduleSlot()?.time === slot.time"
                [disabled]="!slot.available"
                (click)="rescheduleSlot.set(slot)"
              >
                {{ slot.time }}
              </button>
            }
          </div>
        </app-modal>
      </div>
    } @else {
      <div class="ui-page py-16 text-center">
        <p class="text-lg font-medium text-content">Appointment not found</p>
        <a routerLink="/patient/appointments" class="ui-btn-primary mt-4 inline-flex">Back to Appointments</a>
      </div>
    }
  `,
})
export class AppointmentDetailComponent implements OnInit, OnDestroy {
  @Input({ required: true }) id!: string;

  private readonly mock = inject(MockDataService);
  private readonly toast = inject(ToastService);
  private readonly pageContext = inject(PageContextService);

  booking: Booking | undefined;
  documents: Document[] = [];
  documentNames: string[] = [];
  recording: Recording | undefined;
  readonly showCancelModal = signal(false);
  readonly showRescheduleModal = signal(false);
  readonly rescheduleDate = signal('');
  readonly rescheduleSlot = signal<TimeSlot | null>(null);

  readonly rescheduleDates = computed(() => {
    if (!this.booking) return [];
    return [...new Set(this.mock.getAvailableSlots(this.booking.doctorId).map((s) => s.date))];
  });

  readonly rescheduleSlots = computed(() => {
    if (!this.booking) return [];
    return this.mock.getAvailableSlots(this.booking.doctorId).filter((s) => s.date === this.rescheduleDate());
  });

  ngOnInit(): void {
    this.booking = this.mock.getBookingById(this.id);
    if (this.booking) {
      this.pageContext.set({
        title: 'Appointment #' + this.booking.id.toUpperCase(),
        subtitle: this.booking.doctorName,
      });
      this.documents = this.mock.documents.filter((d) => d.bookingId === this.booking!.id);
      this.documentNames = this.documents.map((d) => d.fileName);
      this.recording = this.mock.recordings.find((r) => r.bookingId === this.booking!.id);
      const dates = this.rescheduleDates();
      if (dates.length) this.rescheduleDate.set(dates[0]);
    }
  }

  ngOnDestroy(): void {
    this.pageContext.clearOverride();
  }

  canJoin(): boolean {
    return this.booking?.status === 'confirmed' || this.booking?.status === 'in_progress';
  }

  showPrep(): boolean {
    return this.booking?.status === 'confirmed' || this.booking?.status === 'pending_payment';
  }

  canCancel(): boolean {
    return this.booking?.status === 'confirmed' || this.booking?.status === 'pending_payment';
  }

  canReschedule(): boolean {
    return this.booking?.status === 'confirmed';
  }

  cancelAppointment(): void {
    if (this.booking) {
      this.booking.status = 'cancelled';
      this.booking.paymentStatus = 'refunded';
      this.showCancelModal.set(false);
      this.toast.success('Appointment cancelled. Refund will be processed shortly.');
    }
  }

  confirmReschedule(): void {
    const slot = this.rescheduleSlot();
    if (!this.booking || !slot) {
      this.toast.error('Please select a time slot');
      return;
    }
    this.booking.date = slot.date;
    this.booking.time = slot.time;
    this.booking.endTime = this.addMinutes(slot.time, 30);
    this.showRescheduleModal.set(false);
    this.rescheduleSlot.set(null);
    this.toast.success('Appointment rescheduled successfully');
  }

  downloadDoc(doc: Document): void {
    this.toast.show(`Downloading ${doc.fileName}...`, 'info');
  }

  playRecording(): void {
    this.toast.show('Opening session recording player...', 'info');
  }

  formatDate(date: string): string {
    return new Date(date + 'T00:00:00').toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  formatShortDate(date: string): string {
    return new Date(date + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  private addMinutes(time: string, minutes: number): string {
    const [h, m] = time.split(':').map(Number);
    const total = h * 60 + m + minutes;
    const nh = Math.floor(total / 60) % 24;
    const nm = total % 60;
    return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
  }

  formatType(type: Booking['type']): string {
    const labels: Record<Booking['type'], string> = {
      first_visit: 'First Visit',
      follow_up: 'Follow-up',
      mdt: 'MDT Consultation',
    };
    return labels[type];
  }

  formatStatus(status: Booking['status']): string {
    const labels: Record<Booking['status'], string> = {
      confirmed: 'Confirmed',
      pending_payment: 'Pending Payment',
      in_progress: 'In Progress',
      completed: 'Completed',
      cancelled: 'Cancelled',
    };
    return labels[status];
  }

  formatPaymentStatus(status: Booking['paymentStatus']): string {
    const labels: Record<Booking['paymentStatus'], string> = {
      paid: 'Paid',
      pending: 'Pending',
      refunded: 'Refunded',
      partial_refund: 'Partial Refund',
    };
    return labels[status];
  }

  statusBadge(status: Booking['status']): string {
    const map: Record<Booking['status'], string> = {
      confirmed: 'ui-badge-success',
      pending_payment: 'ui-badge-warning',
      in_progress: 'ui-badge-info',
      completed: 'ui-badge-neutral',
      cancelled: 'ui-badge-danger',
    };
    return map[status];
  }

  paymentBadge(status: Booking['paymentStatus']): string {
    const map: Record<Booking['paymentStatus'], string> = {
      paid: 'ui-badge-success',
      pending: 'ui-badge-warning',
      refunded: 'ui-badge-info',
      partial_refund: 'ui-badge-warning',
    };
    return map[status];
  }
}
