import { Component, computed, inject, Input, OnDestroy, OnInit, signal } from '@angular/core';
import { PageContextService } from '../../../core/services/page-context.service';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { TabsComponent } from '../../../shared/components/tabs/tabs.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { Patient, Booking } from '../../../core/models';

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [RouterLink, TabsComponent, IconComponent],
  template: `
    @if (patient) {
      <div class="ui-portal-page">
        <div class="ui-detail-grid">
          <div class="ui-card ui-card-body text-center lg:col-span-1">
            <img [src]="patient.avatar" class="mx-auto h-24 w-24 rounded-full object-cover ring-2 ring-border" alt="" />
            <h2 class="mt-4 text-lg font-semibold text-content">{{ patient.firstName }} {{ patient.lastName }}</h2>
            <p class="text-sm text-content-muted">{{ patient.email }}</p>
            <p class="mt-1 text-sm text-content-muted">{{ patient.mobile }}</p>
          </div>

          <div class="lg:col-span-2">
            <app-tabs [tabs]="patientTabs" [active]="activeTab()" (tabChange)="activeTab.set($event)" />

            <div class="mt-6 ui-card ui-card-body">
              @if (activeTab() === 'overview') {
                <dl class="grid gap-4 sm:grid-cols-2 text-sm">
                  <div>
                    <dt class="text-content-muted">Date of Birth</dt>
                    <dd class="mt-1 font-medium text-content">{{ patient.dob }}</dd>
                  </div>
                  <div>
                    <dt class="text-content-muted">Gender</dt>
                    <dd class="mt-1 font-medium text-content">{{ patient.gender }}</dd>
                  </div>
                  <div class="sm:col-span-2">
                    <dt class="text-content-muted">Address</dt>
                    <dd class="mt-1 font-medium text-content">{{ patient.address }}, {{ patient.postcode }}</dd>
                  </div>
                </dl>
                @if (patient.medicalSummary) {
                  <div class="mt-6 border-t border-border pt-4">
                    <h3 class="ui-section-title">Medical Summary</h3>
                    <p class="mt-2 text-sm text-content-secondary">{{ patient.medicalSummary }}</p>
                  </div>
                }
              }

              @if (activeTab() === 'appointments') {
                <div class="divide-y divide-border">
                  @for (appt of appointments; track appt.id) {
                    <a [routerLink]="['/doctor/bookings', appt.id]" class="flex items-center justify-between py-4 transition-colors hover:bg-surface-secondary/60 first:pt-0 last:pb-0">
                      <div>
                        <p class="font-medium text-content">{{ formatType(appt.type) }}</p>
                        <p class="text-sm text-content-muted">{{ appt.date }} · {{ appt.time }}</p>
                      </div>
                      <span class="ui-badge" [class.ui-badge-success]="appt.status === 'completed' || appt.status === 'confirmed'" [class.ui-badge-danger]="appt.status === 'cancelled'" [class.ui-badge-neutral]="appt.status !== 'completed' && appt.status !== 'confirmed' && appt.status !== 'cancelled'">
                        {{ formatStatus(appt.status) }}
                      </span>
                    </a>
                  } @empty {
                    <p class="py-8 text-center text-sm text-content-muted">No appointments found.</p>
                  }
                </div>
              }

              @if (activeTab() === 'documents') {
                <ul class="space-y-3">
                  @for (doc of documents; track doc.id) {
                    <li class="flex gap-3 rounded-button border border-border px-3 py-3">
                      <app-icon name="file-text" [size]="16" className="mt-0.5 shrink-0 text-content-muted" />
                      <div>
                        <p class="text-sm font-medium text-content">{{ doc.title }}</p>
                        <p class="mt-0.5 text-xs text-content-muted">{{ doc.fileName }} · {{ doc.uploadedAt }}</p>
                      </div>
                    </li>
                  } @empty {
                    <p class="py-8 text-center text-sm text-content-muted">No documents shared.</p>
                  }
                </ul>
              }
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class PatientDetailComponent implements OnInit, OnDestroy {
  @Input({ required: true }) id!: string;

  private readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);
  private readonly pageContext = inject(PageContextService);

  readonly doctorId = computed(() => this.auth.currentUser()?.id ?? 'doc-1');
  readonly activeTab = signal('overview');

  readonly patientTabs = [
    { id: 'overview', label: 'Overview', icon: 'user' },
    { id: 'appointments', label: 'Appointments', icon: 'calendar' },
    { id: 'documents', label: 'Documents', icon: 'file-text' },
  ];

  patient?: Patient;
  appointments: Booking[] = [];
  documents = this.mock.documents;

  ngOnInit(): void {
    this.patient = this.mock.getPatientById(this.id);
    if (this.patient) {
      this.pageContext.set({
        title: this.patient.firstName + ' ' + this.patient.lastName,
        subtitle: this.patient.city + ', ' + this.patient.country,
      });
    }
    this.appointments = this.mock.bookings
      .filter((b) => b.patientId === this.id && b.doctorId === this.doctorId())
      .sort((a, b) => b.date.localeCompare(a.date));
    const bookingIds = new Set(this.appointments.map((a) => a.id));
    this.documents = this.mock.documents.filter((d) => d.bookingId && bookingIds.has(d.bookingId));
  }

  ngOnDestroy(): void {
    this.pageContext.clearOverride();
  }

  formatType(type: string): string {
    return ({ first_visit: 'First Visit', follow_up: 'Follow-up', mdt: 'MDT Consultation' })[type] ?? type;
  }

  formatStatus(status: string): string {
    return status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }
}
