import { Component, Input, OnDestroy, OnInit, inject, signal, computed } from '@angular/core';
import { PageContextService } from '../../../core/services/page-context.service';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { Doctor, TimeSlot } from '../../../core/models';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';
import { SelectComponent, SelectOption } from '../../../shared/components/select/select.component';
import { SwitchComponent } from '../../../shared/components/switch/switch.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { AiDocumentSummaryComponent } from '../../../shared/components/ai/ai-document-summary/ai-document-summary.component';

@Component({
  selector: 'app-booking-wizard',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    PageHeaderComponent,
    StarRatingComponent,
    SelectComponent,
    SwitchComponent,
    IconComponent,
    AiDocumentSummaryComponent,
  ],
  template: `
    <div class="ui-portal-page">
      @if (doctor) {
        <app-page-header
          [breadcrumbs]="[
            { label: 'Find Doctors', route: '/find-doctors' },
            { label: 'Dr. ' + doctor.firstName + ' ' + doctor.lastName, route: '/doctors/' + doctor.id },
            { label: 'Book' }
          ]"
        />

        <div class="mb-8 flex items-center justify-between overflow-x-auto pb-2">
          @for (label of stepLabels; track label; let i = $index) {
            <div class="flex min-w-0 flex-1 items-center">
              <div
                class="ui-step-dot"
                [class.ui-step-dot-active]="step() === i"
                [class.ui-step-dot-done]="step() > i"
              >
                @if (step() > i) {
                  <app-icon name="check" [size]="14" />
                } @else {
                  {{ i + 1 }}
                }
              </div>
              <span class="ml-2 hidden truncate text-xs font-medium text-content-muted sm:inline" [class.text-content]="step() >= i">{{ label }}</span>
              @if (i < stepLabels.length - 1) {
                <div class="ui-step-line" [class.ui-step-line-done]="step() > i"></div>
              }
            </div>
          }
        </div>

        @if (step() === 0) {
          <div class="ui-card ui-card-body">
            <h2 class="ui-section-title">Select a Time Slot</h2>
            <p class="mt-1 text-sm text-content-muted">Choose an available 30-minute consultation slot</p>

            <div class="mt-4 flex gap-2 overflow-x-auto pb-2">
              @for (date of uniqueDates(); track date) {
                <button
                  type="button"
                  class="ui-date-chip"
                  [class.ui-date-chip-selected]="selectedDate() === date"
                  (click)="selectedDate.set(date)"
                >
                  {{ formatDateLabel(date) }}
                </button>
              }
            </div>

            <div class="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
              @for (slot of slotsForDate(); track slot.time) {
                <button
                  type="button"
                  class="ui-slot-btn"
                  [class.ui-slot-btn-selected]="selectedSlot()?.time === slot.time && selectedSlot()?.date === slot.date"
                  [class.opacity-40]="!slot.available"
                  (click)="selectSlot(slot)"
                >
                  {{ slot.time }}
                </button>
              }
            </div>

            <div class="mt-4 flex flex-wrap items-center gap-4 text-xs text-content-muted">
              <span class="flex items-center gap-1.5">
                <span class="inline-block h-3 w-3 rounded border border-content bg-surface-tertiary"></span> Selected
              </span>
              <span class="flex items-center gap-1.5">
                <span class="inline-block h-3 w-3 rounded border border-border"></span> Available
              </span>
              <span class="flex items-center gap-1.5">
                <span class="inline-block h-3 w-3 rounded border border-border opacity-40"></span> Booked
              </span>
            </div>

            <div class="mt-6 flex justify-end">
              <button type="button" class="ui-btn-primary" (click)="nextStep()">Continue</button>
            </div>
          </div>
        }

        @if (step() === 1) {
          <div class="ui-card ui-card-body">
            <h2 class="ui-section-title">Consultation Details</h2>
            <p class="mt-1 text-sm text-content-muted">Tell the doctor about your concern and upload relevant documents</p>

            <form [formGroup]="detailsForm" class="mt-6 space-y-6">
              <app-select
                label="Consultation Type"
                formControlName="type"
                [options]="consultationTypeOptions"
              />
              <div>
                <label class="ui-label">Problem Summary</label>
                <textarea
                  class="ui-input min-h-[120px]"
                  formControlName="problemSummary"
                  placeholder="Describe your symptoms, diagnosis, or questions for the doctor..."
                ></textarea>
              </div>
              <div>
                <label class="ui-label">Upload Documents</label>
                <div
                  class="ui-upload-zone mt-1"
                  (dragover)="$event.preventDefault()"
                  (drop)="onFileDrop($event)"
                >
                  <app-icon name="paperclip" [size]="28" className="text-content-muted" />
                  <p class="mt-2 text-sm text-content-muted">Drag & drop files here, or click to browse</p>
                  <input type="file" class="mt-3 text-sm text-content-secondary" multiple (change)="onFileSelect($event)" />
                </div>
                @if (uploadedFiles().length) {
                  <ul class="mt-3 space-y-2">
                    @for (file of uploadedFiles(); track file) {
                      <li class="flex items-center justify-between rounded-button bg-surface-secondary px-3 py-2 text-sm">
                        <span class="flex items-center gap-2">
                          <app-icon name="file-text" [size]="14" className="text-content-muted" />
                          {{ file }}
                        </span>
                        <button type="button" class="text-danger hover:underline" (click)="removeFile(file)">Remove</button>
                      </li>
                    }
                  </ul>
                }
              </div>

              <div class="ui-ai-form-section">
                <app-ai-document-summary
                  [problemSummary]="detailsForm.value.problemSummary ?? ''"
                  [fileNames]="uploadedFiles()"
                />
              </div>
            </form>

            <div class="mt-6 flex justify-between">
              <button type="button" class="ui-btn-secondary" (click)="prevStep()">Back</button>
              <button type="button" class="ui-btn-primary" (click)="nextStep()">Continue</button>
            </div>
          </div>
        }

        @if (step() === 2) {
          <div class="grid gap-6 lg:grid-cols-2">
            <div class="ui-card ui-card-body">
              <h2 class="ui-section-title">Booking Summary</h2>
              <div class="mt-6 space-y-4">
                <div class="flex gap-4">
                  <img [src]="doctor.avatar" class="h-16 w-16 rounded-full ring-1 ring-border" alt="" />
                  <div>
                    <p class="font-medium text-content">Dr. {{ doctor.firstName }} {{ doctor.lastName }}</p>
                    <p class="text-sm text-content-muted">{{ doctor.speciality }}</p>
                    <app-star-rating [rating]="doctor.rating" [count]="doctor.reviewCount" />
                  </div>
                </div>
                <div class="ui-divider"></div>
                <div class="space-y-2 text-sm">
                  <div class="flex justify-between"><span class="text-content-muted">Date</span><span>{{ formatDateLabel(displaySlot().date) }}</span></div>
                  <div class="flex justify-between"><span class="text-content-muted">Time</span><span>{{ displaySlot().time }} (30 min)</span></div>
                  <div class="flex justify-between"><span class="text-content-muted">Type</span><span>{{ consultationLabel() }}</span></div>
                  <div class="flex justify-between"><span class="text-content-muted">Documents</span><span>{{ uploadedFiles().length }} file(s)</span></div>
                </div>
                <div class="ui-divider"></div>
                <p class="text-sm text-content-secondary">{{ detailsForm.value.problemSummary }}</p>
              </div>
            </div>

            <div class="ui-card ui-card-body">
              <h2 class="ui-section-title">Fee Breakdown</h2>
              <div class="mt-6 space-y-3">
                <div class="flex justify-between text-sm">
                  <span class="text-content-muted">Consultation fee</span>
                  <span>{{ doctor.currency }} {{ fee() }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-content-muted">Platform fee</span>
                  <span>{{ doctor.currency }} 0</span>
                </div>
                <div class="ui-divider"></div>
                <div class="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{{ doctor.currency }} {{ fee() }}</span>
                </div>
                <p class="text-xs text-content-muted">≈ £{{ gbpEstimate() }} GBP (approximate conversion)</p>
              </div>

              <div class="ui-setting-row mt-6">
                <div>
                  <p class="text-sm font-medium text-content">Terms & Conditions</p>
                  <p class="text-xs text-content-muted">I agree to the cancellation policy and consultation terms</p>
                </div>
                <app-switch [(ngModel)]="termsAccepted" [ngModelOptions]="{ standalone: true }" />
              </div>

              <div class="mt-6 flex justify-between">
                <button type="button" class="ui-btn-secondary" (click)="prevStep()">Back</button>
                <button type="button" class="ui-btn-primary" (click)="nextStep()">Proceed to Payment</button>
              </div>
            </div>
          </div>
        }

        @if (step() === 3) {
          <div class="mx-auto max-w-lg">
            <div class="ui-card ui-card-body">
              <div class="mb-6 flex items-center gap-3">
                <div class="flex h-10 w-10 items-center justify-center rounded-button bg-surface-tertiary ring-1 ring-border">
                  <app-icon name="credit-card" [size]="20" />
                </div>
                <div>
                  <h2 class="ui-section-title">Secure Payment</h2>
                  <p class="text-xs text-content-muted">Powered by Stripe (demo mode)</p>
                </div>
              </div>

              <form [formGroup]="paymentForm" class="space-y-4">
                <div>
                  <label class="ui-label">Card Number</label>
                  <input class="ui-input font-mono" formControlName="cardNumber" placeholder="4242 4242 4242 4242" />
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="ui-label">Expiry</label>
                    <input class="ui-input font-mono" formControlName="expiry" placeholder="MM/YY" />
                  </div>
                  <div>
                    <label class="ui-label">CVC</label>
                    <input class="ui-input font-mono" formControlName="cvc" placeholder="123" />
                  </div>
                </div>
                <div>
                  <label class="ui-label">Name on Card</label>
                  <input class="ui-input" formControlName="name" placeholder="Emma Thompson" />
                </div>
              </form>

              <div class="mt-4 rounded-button bg-surface-secondary p-3 text-sm">
                <div class="flex justify-between font-medium">
                  <span>Total charge</span>
                  <span>{{ doctor.currency }} {{ fee() }}</span>
                </div>
              </div>

              <div class="mt-6 flex justify-between">
                <button type="button" class="ui-btn-secondary" (click)="prevStep()">Back</button>
                <button type="button" class="ui-btn-primary" [disabled]="processing()" (click)="processPayment()">
                  @if (processing()) { Processing... } @else { Pay {{ doctor.currency }} {{ fee() }} }
                </button>
              </div>
            </div>
          </div>
        }

        @if (step() === 4) {
          <div class="mx-auto max-w-lg text-center">
            <div class="ui-card ui-card-body">
              <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
                <app-icon name="check" [size]="32" className="text-success" />
              </div>
              <h2 class="mt-4 text-2xl font-bold text-content">Booking Confirmed!</h2>
              <p class="mt-2 text-content-muted">Your consultation has been scheduled successfully.</p>

              <div class="mt-6 rounded-button bg-surface-secondary p-4 text-left text-sm">
                <p><span class="text-content-muted">Reference:</span> <span class="font-mono font-medium">#{{ bookingRef() }}</span></p>
                <p class="mt-2"><span class="text-content-muted">Doctor:</span> Dr. {{ doctor.firstName }} {{ doctor.lastName }}</p>
                <p class="mt-1"><span class="text-content-muted">Date:</span> {{ formatDateLabel(displaySlot().date) }} at {{ displaySlot().time }}</p>
                <p class="mt-1"><span class="text-content-muted">Amount paid:</span> {{ doctor.currency }} {{ fee() }}</p>
              </div>

              <p class="mt-4 text-xs text-content-muted">A confirmation email has been sent to your registered address.</p>

              <div class="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <a routerLink="/patient/appointments" class="ui-btn-primary">View Appointments</a>
                <a routerLink="/patient/dashboard" class="ui-btn-secondary">Go to Dashboard</a>
              </div>
            </div>
          </div>
        }
      } @else {
        <div class="ui-page py-16 text-center">
          <p class="text-lg font-medium text-content">Doctor not found</p>
          <a routerLink="/find-doctors" class="ui-btn-primary mt-4 inline-flex">Browse Doctors</a>
        </div>
      }
    </div>
  `,
})
export class BookingWizardComponent implements OnInit, OnDestroy {
  @Input({ required: true }) doctorId!: string;

  private readonly mock = inject(MockDataService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly pageContext = inject(PageContextService);

  doctor: Doctor | undefined;
  readonly step = signal(0);
  readonly stepLabels = ['Select Slot', 'Details', 'Preview', 'Payment', 'Confirm'];
  readonly selectedDate = signal('');
  readonly selectedSlot = signal<TimeSlot | null>(null);
  readonly uploadedFiles = signal<string[]>([]);
  readonly processing = signal(false);
  readonly bookingRef = signal('');
  termsAccepted = true;

  slots: TimeSlot[] = [];

  readonly uniqueDates = computed(() => [...new Set(this.slots.map((s) => s.date))]);

  readonly slotsForDate = computed(() =>
    this.slots.filter((s) => s.date === this.selectedDate())
  );

  readonly consultationTypeOptions: SelectOption[] = [];

  readonly detailsForm = this.fb.group({
    type: ['first_visit'],
    problemSummary: [''],
  });

  readonly paymentForm = this.fb.group({
    cardNumber: [''],
    expiry: [''],
    cvc: [''],
    name: [''],
  });

  ngOnInit(): void {
    this.doctor = this.mock.getDoctorById(this.doctorId);
    if (this.doctor) {
      this.pageContext.set({
        title: 'Book with Dr. ' + this.doctor.firstName + ' ' + this.doctor.lastName,
        subtitle: this.doctor.speciality,
      });
      this.consultationTypeOptions.push(
        { value: 'first_visit', label: `First Visit (${this.doctor.currency} ${this.doctor.firstVisitFee})` },
        { value: 'follow_up', label: `Follow-up (${this.doctor.currency} ${this.doctor.followUpFee})` },
      );
      this.slots = this.mock.getAvailableSlots(this.doctorId);
      const dates = [...new Set(this.slots.map((s) => s.date))];
      if (dates.length) this.selectedDate.set(dates[0]);
      const firstSlot = this.slots.find((s) => s.available) ?? this.slots[0];
      if (firstSlot) this.selectedSlot.set(firstSlot);
    }
  }

  ngOnDestroy(): void {
    this.pageContext.clearOverride();
  }

  selectSlot(slot: TimeSlot): void {
    this.selectedSlot.set(slot);
  }

  displaySlot(): TimeSlot {
    if (this.selectedSlot()) return this.selectedSlot()!;
    const date = this.selectedDate() || this.slots[0]?.date || '2026-06-10';
    return { date, time: '09:00', available: true };
  }

  fee(): number {
    if (!this.doctor) return 0;
    return this.detailsForm.value.type === 'follow_up'
      ? this.doctor.followUpFee
      : this.doctor.firstVisitFee;
  }

  gbpEstimate(): number {
    const rates: Record<string, number> = { GBP: 1, USD: 0.79, EUR: 0.86, INR: 0.0095, AED: 0.22, AUD: 0.52 };
    return Math.round(this.fee() * (rates[this.doctor?.currency ?? 'GBP'] ?? 1));
  }

  consultationLabel(): string {
    return this.detailsForm.value.type === 'follow_up' ? 'Follow-up Visit' : 'First Visit';
  }

  formatDateLabel(date: string): string {
    return new Date(date + 'T00:00:00').toLocaleDateString('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      const names = Array.from(input.files).map((f) => f.name);
      this.uploadedFiles.update((list) => [...list, ...names]);
    }
  }

  onFileDrop(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer?.files) {
      const names = Array.from(event.dataTransfer.files).map((f) => f.name);
      this.uploadedFiles.update((list) => [...list, ...names]);
    }
  }

  removeFile(name: string): void {
    this.uploadedFiles.update((list) => list.filter((f) => f !== name));
  }

  nextStep(): void {
    if (this.step() === 0 && !this.selectedSlot()) {
      const first = this.slots.find((s) => s.available) ?? this.slots[0];
      if (first) this.selectedSlot.set(first);
    }
    this.step.update((s) => Math.min(s + 1, 4));
  }

  prevStep(): void {
    this.step.update((s) => Math.max(s - 1, 0));
  }

  processPayment(): void {
    this.processing.set(true);
    setTimeout(() => {
      this.bookingRef.set('BK-' + Date.now().toString(36).toUpperCase());
      this.processing.set(false);
      this.toast.success('Payment successful');
      this.nextStep();
    }, 1500);
  }
}
