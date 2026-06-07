import { Component, inject, Input, OnDestroy, OnInit, signal, computed } from '@angular/core';
import { PageContextService } from '../../../core/services/page-context.service';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { TabsComponent } from '../../../shared/components/tabs/tabs.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { AiPrepPanelComponent } from '../../../shared/components/ai/ai-prep-panel/ai-prep-panel.component';
import { Booking, TimeSlot } from '../../../core/models';

@Component({
  selector: 'app-booking-detail',
  standalone: true,
  imports: [FormsModule, RouterLink, PageHeaderComponent, ModalComponent, IconComponent, TabsComponent, AiPrepPanelComponent],
  template: `
    @if (booking) {
      <div class="ui-portal-page">
        <app-page-header
          [breadcrumbs]="[
            { label: 'Bookings', route: '/doctor/bookings' },
            { label: booking.id.toUpperCase() },
          ]"
        >
          @if (booking.status === 'confirmed') {
            <a [routerLink]="['/consultation', booking.id, 'lobby']" class="ui-btn-primary">
              <app-icon name="video" [size]="16" /> Join Consultation Room
            </a>
          }
        </app-page-header>

        <app-tabs class="mt-1 block" [tabs]="detailTabs" [active]="activeTab()" (tabChange)="activeTab.set($event)" />

        <div class="ui-detail-grid">
          <div class="ui-stack-sections lg:col-span-2">
            @if (activeTab() === 'details') {
              <div class="ui-card ui-card-body">
              <h2 class="ui-section-title">Appointment Details</h2>
              <dl class="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt class="text-sm text-content-muted">Patient</dt>
                  <dd class="mt-1 font-medium text-content">
                    <a [routerLink]="['/doctor/patients', booking.patientId]" class="text-content hover:underline">
                      {{ booking.patientName }}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt class="text-sm text-content-muted">Consultation Type</dt>
                  <dd class="mt-1 font-medium text-content">{{ formatType(booking.type) }}</dd>
                </div>
                <div>
                  <dt class="text-sm text-content-muted">Date</dt>
                  <dd class="mt-1 font-medium text-content">{{ booking.date }}</dd>
                </div>
                <div>
                  <dt class="text-sm text-content-muted">Time</dt>
                  <dd class="mt-1 font-medium text-content">{{ booking.time }} – {{ booking.endTime }}</dd>
                </div>
                <div>
                  <dt class="text-sm text-content-muted">Status</dt>
                  <dd class="mt-1">
                    <span
                      class="ui-badge"
                      [class.ui-badge-success]="booking.status === 'confirmed' || booking.status === 'completed'"
                      [class.ui-badge-warning]="booking.status === 'pending_payment'"
                      [class.ui-badge-danger]="booking.status === 'cancelled'"
                      [class.ui-badge-info]="booking.status === 'in_progress'"
                    >
                      {{ formatStatus(booking.status) }}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt class="text-sm text-content-muted">Payment</dt>
                  <dd class="mt-1 font-medium text-content">
                    {{ booking.currency }} {{ booking.amount }}
                    <span class="ui-badge-neutral ml-2">{{ booking.paymentStatus }}</span>
                  </dd>
                </div>
              </dl>
              </div>
            }

            @if (activeTab() === 'clinical') {
              <div class="ui-tab-panel-stack">
                @if (booking.status === 'confirmed' || booking.problemSummary) {
                  <app-ai-prep-panel mode="doctor" [booking]="booking" [fileNames]="documentNames" />
                }
                @if (booking.problemSummary) {
                  <div class="ui-card ui-card-body">
                    <h2 class="ui-section-title">Patient's Problem Summary</h2>
                    <p class="mt-3 text-content-secondary">{{ booking.problemSummary }}</p>
                  </div>
                }
                @if (booking.notes) {
                  <div class="ui-card ui-card-body">
                    <h2 class="ui-section-title">Consultation Notes</h2>
                    <p class="mt-3 text-content-secondary">{{ booking.notes }}</p>
                  </div>
                }
                @if (!booking.problemSummary && !booking.notes && booking.status !== 'confirmed') {
                  <div class="ui-card ui-card-body py-12 text-center text-content-muted">No clinical notes for this booking.</div>
                }
              </div>
            }

            @if (activeTab() === 'documents') {
              @if (documents.length) {
                <div class="ui-card ui-card-body">
                  <h2 class="ui-section-title">Shared Documents</h2>
                  <ul class="mt-4 space-y-3">
                    @for (doc of documents; track doc.id) {
                      <li class="flex items-center justify-between rounded-button border border-border px-4 py-3">
                        <div class="flex items-center gap-3">
                          <app-icon name="file-text" [size]="18" className="text-content-muted" />
                          <div>
                            <p class="font-medium text-content">{{ doc.title }}</p>
                            <p class="text-xs text-content-muted">{{ doc.fileName }}</p>
                          </div>
                        </div>
                        <button type="button" class="ui-btn-secondary text-xs">Download</button>
                      </li>
                    }
                  </ul>
                </div>
              } @else {
                <div class="ui-card ui-card-body py-12 text-center text-content-muted">No documents shared.</div>
              }
            }
          </div>

          <div class="ui-stack-sections">
            @if (booking.status === 'confirmed') {
              <div class="ui-card ui-card-body space-y-3">
                <h2 class="ui-section-title">Actions</h2>
                <a [routerLink]="['/consultation', booking.id, 'lobby']" class="ui-btn-primary w-full">
                  <app-icon name="video" [size]="16" /> Join Consultation Room
                </a>
                <button type="button" class="ui-btn-secondary w-full" (click)="showReschedule.set(true)">
                  <app-icon name="rotate-ccw" [size]="16" /> Reschedule
                </button>
                <button type="button" class="ui-btn-danger w-full" (click)="showCancel.set(true)">Cancel Booking</button>
              </div>
            }

            <div class="ui-card ui-card-body text-sm text-content-secondary">
              <p class="font-medium text-content">Cancellation Policy</p>
              <p class="mt-2">Free cancellation up to 24 hours before the appointment. Late cancellations may incur a fee.</p>
            </div>
          </div>
        </div>
      </div>

      <app-modal
        [open]="showCancel()"
        title="Cancel Booking"
        confirmLabel="Confirm Cancellation"
        (close)="showCancel.set(false)"
        (confirm)="cancelBooking()"
      >
        <p class="text-content-secondary">
          Are you sure you want to cancel this appointment with {{ booking.patientName }} on {{ booking.date }}?
          The patient will be notified and refunded according to policy.
        </p>
      </app-modal>

      <app-modal
        [open]="showReschedule()"
        title="Reschedule Booking"
        confirmLabel="Send Reschedule Request"
        (close)="showReschedule.set(false)"
        (confirm)="rescheduleBooking()"
      >
        <p class="mb-4 text-content-secondary">Select a new date and time for this appointment.</p>
        <div class="flex gap-2 overflow-x-auto pb-2">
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
    }
  `,
})
export class BookingDetailComponent implements OnInit, OnDestroy {
  @Input({ required: true }) id!: string;

  private readonly mock = inject(MockDataService);
  private readonly toast = inject(ToastService);
  private readonly pageContext = inject(PageContextService);

  booking?: Booking;
  documents: typeof this.mock.documents = [];
  documentNames: string[] = [];
  readonly activeTab = signal('details');
  readonly detailTabs = [
    { id: 'details', label: 'Details', icon: 'clipboard-list' },
    { id: 'clinical', label: 'Clinical Notes', icon: 'file-text' },
    { id: 'documents', label: 'Documents', icon: 'paperclip' },
  ];
  readonly showCancel = signal(false);
  readonly showReschedule = signal(false);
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
        title: 'Booking ' + this.booking.id.toUpperCase(),
        subtitle: this.booking.patientName + ' · ' + this.booking.date,
      });
    }
    this.documents = this.mock.documents.filter((d) => d.bookingId === this.id);
    this.documentNames = this.documents.map((d) => d.fileName);
    const dates = this.rescheduleDates();
    if (dates.length) this.rescheduleDate.set(dates[0]);
  }

  ngOnDestroy(): void {
    this.pageContext.clearOverride();
  }

  cancelBooking(): void {
    this.showCancel.set(false);
    this.toast.success('Booking cancelled. Patient has been notified.');
  }

  rescheduleBooking(): void {
    const slot = this.rescheduleSlot();
    if (!this.booking || !slot) {
      this.toast.error('Please select a time slot');
      return;
    }
    this.booking.date = slot.date;
    this.booking.time = slot.time;
    this.booking.endTime = this.addMinutes(slot.time, 30);
    this.showReschedule.set(false);
    this.rescheduleSlot.set(null);
    this.toast.success('Reschedule request sent to patient.');
  }

  formatType(type: string): string {
    const labels: Record<string, string> = {
      first_visit: 'First Visit',
      follow_up: 'Follow-up',
      mdt: 'MDT Consultation',
    };
    return labels[type] ?? type;
  }

  formatStatus(status: string): string {
    return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  formatShortDate(date: string): string {
    return new Date(date + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  private addMinutes(time: string, minutes: number): string {
    const [h, m] = time.split(':').map(Number);
    const total = h * 60 + m + minutes;
    return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }
}
