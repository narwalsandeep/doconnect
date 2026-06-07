import { Component, Input, OnDestroy, OnInit, inject } from '@angular/core';
import { PageContextService } from '../../../core/services/page-context.service';
import { RouterLink } from '@angular/router';
import { MockDataService } from '../../../core/services/mock-data.service';
import { Booking, Patient, Payment } from '../../../core/models';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [RouterLink, PageHeaderComponent],
  template: `
    @if (patient) {
      <div class="ui-portal-page">
        <app-page-header
          [breadcrumbs]="[
            { label: 'Admin', route: '/admin/dashboard' },
            { label: 'Patients', route: '/admin/patients' },
            { label: patient.firstName + ' ' + patient.lastName },
          ]"
        />

        <div class="ui-detail-grid">
          <div class="ui-form-stack lg:col-span-2">
            <div class="ui-card ui-card-body">
              <div class="flex gap-6">
                <img [src]="patient.avatar" class="h-24 w-24 rounded-full" alt="" />
                <div>
                  <div class="flex flex-wrap gap-2">
                    @if (patient.isActive) {
                      <span class="ui-badge-success">Active</span>
                    } @else {
                      <span class="ui-badge-neutral">Inactive</span>
                    }
                    @if (patient.isVerified) {
                      <span class="ui-badge-info">Verified</span>
                    }
                  </div>
                  <dl class="mt-4 grid gap-3 sm:grid-cols-2">
                    <div>
                      <dt class="text-sm text-content-muted">Email</dt>
                      <dd class="font-medium">{{ patient.email }}</dd>
                    </div>
                    <div>
                      <dt class="text-sm text-content-muted">Mobile</dt>
                      <dd class="font-medium">{{ patient.mobile }}</dd>
                    </div>
                    <div>
                      <dt class="text-sm text-content-muted">Date of Birth</dt>
                      <dd class="font-medium">{{ patient.dob }}</dd>
                    </div>
                    <div>
                      <dt class="text-sm text-content-muted">Gender</dt>
                      <dd class="font-medium">{{ patient.gender }}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>

            @if (patient.medicalSummary) {
              <div class="ui-card ui-card-body">
                <h3 class="font-semibold text-content">Medical Summary</h3>
                <p class="mt-3 text-sm text-content-secondary">{{ patient.medicalSummary }}</p>
              </div>
            }

            <div class="ui-card ui-card-body">
              <h3 class="font-semibold text-content">Booking History</h3>
              <div class="mt-4 divide-y divide-border">
                @for (booking of bookings; track booking.id) {
                  <div class="flex items-center justify-between py-3">
                    <div>
                      <p class="text-sm font-medium">{{ booking.doctorName }}</p>
                      <p class="text-xs text-content-muted">
                        {{ booking.date }} · {{ booking.time }} · {{ booking.type }}
                      </p>
                    </div>
                    <div class="text-right">
                      <span [class]="statusBadge(booking.status)">{{ booking.status }}</span>
                      <p class="mt-1 text-xs text-content-muted">
                        {{ booking.currency }} {{ booking.amount }}
                      </p>
                    </div>
                  </div>
                } @empty {
                  <p class="py-4 text-sm text-content-muted">No bookings yet.</p>
                }
              </div>
            </div>
          </div>

          <div class="space-y-6">
            <div class="ui-card ui-card-body">
              <h3 class="font-semibold text-content">Address</h3>
              <p class="mt-3 text-sm text-content-secondary">{{ patient.address }}</p>
              <p class="text-sm text-content-secondary">{{ patient.postcode }}</p>
              <p class="text-sm text-content-muted">{{ patient.city }}, {{ patient.country }}</p>
            </div>

            <div class="ui-card ui-card-body">
              <h3 class="font-semibold text-content">Payment History</h3>
              <div class="mt-4 space-y-3">
                @for (payment of payments; track payment.id) {
                  <div class="flex items-center justify-between text-sm">
                    <div>
                      <p class="font-medium">{{ payment.currency }} {{ payment.amount }}</p>
                      <p class="text-xs text-content-muted">{{ payment.date }} · {{ payment.method }}</p>
                    </div>
                    <span [class]="paymentBadge(payment.status)">{{ payment.status }}</span>
                  </div>
                } @empty {
                  <p class="text-sm text-content-muted">No payments recorded.</p>
                }
              </div>
            </div>

            <div class="ui-card ui-card-body">
              <h3 class="font-semibold text-content">Account Info</h3>
              <dl class="mt-4 space-y-3 text-sm">
                <div class="flex justify-between">
                  <dt class="text-content-muted">Member since</dt>
                  <dd class="font-medium">{{ patient.createdAt }}</dd>
                </div>
                <div class="flex justify-between">
                  <dt class="text-content-muted">Total bookings</dt>
                  <dd class="font-medium">{{ bookings.length }}</dd>
                </div>
                <div class="flex justify-between">
                  <dt class="text-content-muted">Total spent (GBP)</dt>
                  <dd class="font-medium">£{{ totalSpent }}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    } @else {
      <div class="ui-portal-page">
        <div class="ui-card ui-card-body text-center">
          <p class="text-content-muted">Patient not found.</p>
          <a routerLink="/admin/patients" class="ui-btn-primary mt-4">Back to Patients</a>
        </div>
      </div>
    }
  `,
})
export class PatientDetailComponent implements OnInit, OnDestroy {
  @Input({ required: true }) id!: string;

  private readonly mock = inject(MockDataService);
  private readonly pageContext = inject(PageContextService);

  patient: Patient | undefined;
  bookings: Booking[] = [];
  payments: Payment[] = [];
  totalSpent = 0;

  ngOnInit(): void {
    this.patient = this.mock.getPatientById(this.id);
    if (this.patient) {
      this.pageContext.set({
        title: this.patient.firstName + ' ' + this.patient.lastName,
        subtitle: this.patient.city + ', ' + this.patient.country,
      });
    }
    this.bookings = this.mock.bookings.filter((b) => b.patientId === this.id);
    this.payments = this.mock.payments.filter((p) =>
      this.bookings.some((b) => b.id === p.bookingId)
    );
    this.totalSpent = this.payments
      .filter((p) => p.status === 'paid')
      .reduce((sum, p) => sum + p.gbpAmount, 0);
  }

  ngOnDestroy(): void {
    this.pageContext.clearOverride();
  }

  statusBadge(status: string): string {
    const map: Record<string, string> = {
      confirmed: 'ui-badge-success',
      completed: 'ui-badge-info',
      cancelled: 'ui-badge-danger',
      pending_payment: 'ui-badge-warning',
    };
    return `ui-badge ${map[status] ?? 'ui-badge-neutral'}`;
  }

  paymentBadge(status: string): string {
    const map: Record<string, string> = {
      paid: 'ui-badge-success',
      refunded: 'ui-badge-danger',
      partial_refund: 'ui-badge-warning',
    };
    return `ui-badge ${map[status] ?? 'ui-badge-neutral'}`;
  }
}
