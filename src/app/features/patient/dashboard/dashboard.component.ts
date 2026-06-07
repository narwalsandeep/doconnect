import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { PageContextService } from '../../../core/services/page-context.service';
import {
  DashboardPeriod,
  DASHBOARD_PERIOD_TABS,
  isWithinPastPeriod,
  isWithinUpcomingPeriod,
  periodSummaryLabel,
} from '../../../core/utils/dashboard-period.util';
import { Booking } from '../../../core/models';
import { DashboardFilterBarComponent } from '../../../shared/components/dashboard/dashboard-filter-bar/dashboard-filter-bar.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { BarChartComponent } from '../../../shared/components/charts/bar-chart.component';
import { AreaChartComponent } from '../../../shared/components/charts/area-chart.component';
import { DonutChartComponent } from '../../../shared/components/charts/donut-chart.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';

type StatusFilter = 'all' | 'confirmed' | 'completed';

@Component({
  selector: 'app-patient-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    StatCardComponent,
    BarChartComponent,
    AreaChartComponent,
    DonutChartComponent,
    IconComponent,
    DashboardFilterBarComponent,
  ],
  template: `
    <div class="ui-portal-page">
      @if (nextAppointment(); as next) {
        <div class="ui-dashboard-insight">
          <div class="flex items-start gap-3">
            <div class="ui-appt-date">
              <span class="text-[10px] uppercase text-brand-600">{{ formatDay(next.date) }}</span>
              <span class="text-lg font-semibold leading-none text-brand-700">{{ formatDateNum(next.date) }}</span>
            </div>
            <div>
              <p class="text-sm font-semibold text-content">Next consultation with {{ next.doctorName }}</p>
              <p class="mt-0.5 text-xs text-content-muted">
                {{ next.time }} – {{ next.endTime }} · {{ formatType(next.type) }} · {{ daysUntil(next.date) }}
              </p>
            </div>
          </div>
          <div class="flex shrink-0 flex-wrap gap-2">
            <a [routerLink]="['/patient/appointments', next.id]" class="ui-btn-secondary text-xs">View details</a>
            <a routerLink="/patient/appointments" class="ui-btn-primary text-xs">Prepare for visit</a>
          </div>
        </div>
      }

      <app-dashboard-filter-bar
        title="Care overview"
        [summary]="filterSummary()"
        [periodTabs]="periodTabs"
        [period]="period()"
        [chips]="statusChips()"
        [chip]="statusFilter()"
        (periodChange)="onPeriodChange($event)"
        (chipChange)="onStatusChange($event)"
      >
        <a dashboardActions routerLink="/patient/search" class="ui-btn-primary">
          <app-icon name="plus" [size]="16" /> Book Consultation
        </a>
      </app-dashboard-filter-bar>

      <div class="ui-dashboard-stats-grid 2xl:grid-cols-4">
        <app-stat-card label="Upcoming" [value]="filteredStats().upcoming" icon="calendar" [change]="periodChangeLabel('scheduled')" />
        <app-stat-card label="Completed" [value]="filteredStats().completed" icon="check" [change]="periodChangeLabel('completed')" />
        <app-stat-card label="Documents" [value]="filteredStats().documents" icon="file-text" change="Linked to visits" iconTone="info" />
        <app-stat-card label="Care spend" [value]="'£' + filteredStats().spent" icon="credit-card" [change]="periodChangeLabel('spend')" />
      </div>

      <div class="ui-dashboard-split-grid">
        <div class="ui-dashboard-panel xl:col-span-8">
          <div class="ui-dashboard-panel-header">
            <div>
              <h3 class="ui-section-title">Appointments</h3>
              <p class="ui-section-subtitle">Filtered schedule and weekly distribution</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="ui-dashboard-metric-pill">
                <app-icon name="calendar-days" [size]="12" className="ui-icon-accent" />
                {{ filteredBookings().length }} shown
              </span>
              <a routerLink="/patient/appointments" class="text-xs font-medium text-brand-600 hover:text-brand-700">View all</a>
            </div>
          </div>
          <div class="border-b border-border px-4 py-3 sm:px-5">
            <p class="text-xs font-medium uppercase tracking-wide text-content-muted">Weekly distribution</p>
            <div class="ui-chart-frame-sm">
              <app-bar-chart [data]="upcomingChart()" [chartHeight]="120" />
            </div>
          </div>
          @if (filteredBookings().length) {
            <div class="divide-y divide-border">
              @for (appt of filteredBookings(); track appt.id) {
                <a [routerLink]="['/patient/appointments', appt.id]" class="ui-dashboard-list-row">
                  <div class="ui-appt-date">
                    <span class="text-[10px] uppercase text-brand-600">{{ formatDay(appt.date) }}</span>
                    <span class="text-lg font-semibold leading-none text-brand-700">{{ formatDateNum(appt.date) }}</span>
                  </div>
                  <div class="min-w-0 flex-1">
                    <p class="text-sm font-medium text-content">{{ appt.doctorName }}</p>
                    <p class="text-xs text-content-muted">{{ appt.time }} – {{ appt.endTime }} · {{ formatType(appt.type) }}</p>
                  </div>
                  <div class="hidden text-right sm:block">
                    <p class="text-sm font-medium text-content">£{{ appt.amount }}</p>
                    <p class="text-xs text-content-muted">{{ appt.paymentStatus }}</p>
                  </div>
                  <span class="ui-badge" [class.ui-badge-success]="appt.status === 'completed'">{{ formatStatus(appt.status) }}</span>
                </a>
              }
            </div>
          } @else {
            <div class="px-6 py-12 text-center">
              <p class="text-sm text-content-muted">No appointments match your filters.</p>
              <a routerLink="/patient/search" class="ui-btn-primary mt-4 inline-flex">Find a Doctor</a>
            </div>
          }
        </div>

        <div class="ui-dashboard-sidebar-stack">
          <div class="ui-card ui-card-body">
            <h3 class="ui-section-title">Care reminders</h3>
            <p class="ui-section-subtitle">Stay ready for your next visit</p>
            <ul class="mt-4 space-y-3">
              @for (item of careReminders(); track item.label) {
                <li class="flex items-start gap-3 rounded-button border border-border px-3 py-2.5">
                  <app-icon [name]="item.done ? 'check' : 'circle-help'" [size]="16" [className]="item.done ? 'text-brand-600' : 'text-content-muted'" />
                  <div>
                    <p class="text-sm font-medium text-content" [class.line-through]="item.done" [class.opacity-60]="item.done">{{ item.label }}</p>
                    <p class="text-xs text-content-muted">{{ item.hint }}</p>
                  </div>
                </li>
              }
            </ul>
          </div>
          <div class="ui-card ui-card-body">
            <h3 class="ui-section-title">Care activity</h3>
            <p class="ui-section-subtitle">Consultations in selected period</p>
            <div class="ui-chart-frame-sm">
              <app-area-chart [data]="activityTrend()" />
            </div>
          </div>
          <div class="ui-card ui-card-body">
            <h3 class="ui-section-title">Visit types</h3>
            <p class="ui-section-subtitle">Mix of consultation types</p>
            <div class="mt-4">
              <app-donut-chart [data]="visitMix()" centerLabel="Visits" />
            </div>
          </div>
        </div>
      </div>

      @if (recentDoctors().length) {
        <div>
          <div class="ui-section-head mb-3">
            <div>
              <h3 class="ui-section-title">Your care team</h3>
              <p class="ui-section-subtitle">Specialists you've consulted recently</p>
            </div>
            <a routerLink="/patient/search" class="text-xs font-medium text-content-muted hover:text-content">Browse all</a>
          </div>
          <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            @for (doc of recentDoctors(); track doc.id) {
              <div class="ui-card p-4">
                <div class="flex items-center gap-3">
                  <img [src]="doc.avatar" class="h-12 w-12 rounded-full object-cover ring-1 ring-border" alt="" />
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-sm font-medium text-content">Dr. {{ doc.firstName }} {{ doc.lastName }}</p>
                    <p class="truncate text-xs text-content-muted">{{ doc.speciality }}</p>
                    <p class="mt-1 text-xs text-brand-600">★ {{ doc.rating }} · {{ doc.reviewCount }} reviews</p>
                  </div>
                </div>
                <div class="mt-4 flex gap-2">
                  <a [routerLink]="['/doctors', doc.id]" class="ui-btn-secondary flex-1 text-xs">Profile</a>
                  <a [routerLink]="['/patient/book', doc.id]" class="ui-btn-primary flex-1 text-xs">Book again</a>
                </div>
              </div>
            }
          </div>
        </div>
      }

      <div class="ui-dashboard-quick-grid">
        @for (item of quickLinks; track item.label) {
          <a [routerLink]="item.route" class="ui-quick-action-card group">
            <div class="ui-quick-action-icon">
              <app-icon [name]="item.icon" [size]="18" className="ui-icon-accent" />
            </div>
            <div>
              <p class="text-sm font-medium text-content">{{ item.label }}</p>
              <p class="text-xs text-content-muted">{{ item.desc }}</p>
            </div>
          </a>
        }
      </div>
    </div>
  `,
})
export class DashboardComponent implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  private readonly mock = inject(MockDataService);
  private readonly pageContext = inject(PageContextService);

  readonly periodTabs = DASHBOARD_PERIOD_TABS;
  readonly period = signal<DashboardPeriod>('30d');
  readonly statusFilter = signal<StatusFilter>('all');

  readonly patientId = computed(() => this.auth.currentUser()?.id ?? 'pat-1');

  readonly patientBookings = computed(() =>
    this.mock.bookings.filter((b) => b.patientId === this.patientId())
  );

  readonly filteredBookings = computed(() => {
    const status = this.statusFilter();
    return this.patientBookings()
      .filter((b) => {
        if (status !== 'all' && b.status !== status) return false;
        if (b.status === 'confirmed') return isWithinUpcomingPeriod(b.date, this.period());
        if (b.status === 'completed') return isWithinPastPeriod(b.date, this.period());
        return isWithinPastPeriod(b.date, this.period()) || isWithinUpcomingPeriod(b.date, this.period());
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  });

  readonly filteredStats = computed(() => {
    const bookings = this.patientBookings();
    const period = this.period();
    const upcoming = bookings.filter((b) => b.status === 'confirmed' && isWithinUpcomingPeriod(b.date, period)).length;
    const completed = bookings.filter((b) => b.status === 'completed' && isWithinPastPeriod(b.date, period)).length;
    const inScope = bookings.filter(
      (b) =>
        (b.status === 'confirmed' && isWithinUpcomingPeriod(b.date, period)) ||
        (b.status === 'completed' && isWithinPastPeriod(b.date, period))
    );
    const documents = this.mock.documents.filter((d) => inScope.some((b) => b.id === d.bookingId)).length;
    const spent = this.mock.payments
      .filter((p) => p.patientId === this.patientId() && p.status === 'paid')
      .filter((p) => {
        const booking = bookings.find((b) => b.id === p.bookingId);
        return booking ? isWithinPastPeriod(booking.date, period) : period === 'all';
      })
      .reduce((s, p) => s + p.gbpAmount, 0);
    return { upcoming, completed, documents, spent };
  });

  readonly statusChips = computed(() => {
    const bookings = this.patientBookings();
    const period = this.period();
    return [
      { id: 'all', label: 'All', count: bookings.filter((b) => this.matchesPeriod(b, period)).length },
      {
        id: 'confirmed',
        label: 'Upcoming',
        count: bookings.filter((b) => b.status === 'confirmed' && isWithinUpcomingPeriod(b.date, period)).length,
      },
      {
        id: 'completed',
        label: 'Completed',
        count: bookings.filter((b) => b.status === 'completed' && isWithinPastPeriod(b.date, period)).length,
      },
    ];
  });

  readonly filterSummary = computed(() =>
    periodSummaryLabel(this.period(), this.filteredBookings().length, 'appointments')
  );

  readonly nextAppointment = computed(() => {
    const now = new Date();
    return this.patientBookings()
      .filter((b) => b.status === 'confirmed' && new Date(`${b.date}T${b.time}`) >= now)
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))[0] ?? null;
  });

  readonly recentDoctors = computed(() => {
    const doctorIds = [
      ...new Set(
        this.patientBookings()
          .filter((b) => b.status === 'completed' || b.status === 'confirmed')
          .map((b) => b.doctorId)
      ),
    ];
    return doctorIds
      .map((id) => this.mock.getDoctorById(id))
      .filter(Boolean)
      .slice(0, 3) as NonNullable<ReturnType<MockDataService['getDoctorById']>>[];
  });

  readonly upcomingChart = computed(() => {
    const labels = ['This wk', 'Wk 2', 'Wk 3', 'Wk 4'];
    const counts = [0, 0, 0, 0];
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    for (const appt of this.filteredBookings().filter((b) => b.status === 'confirmed')) {
      const date = new Date(`${appt.date}T00:00:00`);
      const diffDays = Math.floor((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays < 0) continue;
      const weekIndex = Math.min(Math.floor(diffDays / 7), labels.length - 1);
      counts[weekIndex]++;
    }

    return labels.map((label, i) => ({
      label,
      value: counts[i],
      highlight: counts[i] > 0 && counts[i] === Math.max(...counts),
    }));
  });

  readonly activityTrend = computed(() => {
    const months = ['Mar', 'Apr', 'May', 'Jun'];
    const counts = new Map(months.map((m) => [m, 0]));

    for (const booking of this.filteredBookings()) {
      const month = new Date(`${booking.date}T00:00:00`).toLocaleDateString('en-GB', { month: 'short' });
      if (counts.has(month)) {
        counts.set(month, (counts.get(month) ?? 0) + 1);
      }
    }

    return months.map((label) => ({ label, value: counts.get(label) ?? 0 }));
  });

  readonly visitMix = computed(() => {
    const bookings = this.filteredBookings();
    const totals = { first_visit: 0, follow_up: 0, mdt: 0 };
    for (const booking of bookings) {
      if (booking.type in totals) {
        totals[booking.type as keyof typeof totals]++;
      }
    }
    const sum = Object.values(totals).reduce((s, n) => s + n, 0) || 1;
    return [
      { label: 'First visit', value: Math.round((totals.first_visit / sum) * 100) },
      { label: 'Follow-up', value: Math.round((totals.follow_up / sum) * 100) },
      { label: 'MDT', value: Math.round((totals.mdt / sum) * 100) },
    ];
  });

  readonly careReminders = computed(() => [
    { label: 'Upload latest blood reports', hint: 'Helps your oncologist prepare', done: this.filteredStats().documents > 0 },
    { label: 'Complete pre-visit questionnaire', hint: 'Available 48h before appointment', done: !!this.nextAppointment() },
    { label: 'Review medication list', hint: 'Update in your profile', done: false },
  ]);

  readonly quickLinks = [
    { label: 'Find a specialist', desc: 'Search by cancer type', route: '/patient/search', icon: 'search' },
    { label: 'My documents', desc: 'Upload reports', route: '/patient/profile', icon: 'file-text' },
    { label: 'Payments', desc: 'Transaction history', route: '/patient/payments', icon: 'credit-card' },
    { label: 'Security', desc: 'MFA & preferences', route: '/patient/settings', icon: 'settings' },
  ];

  onPeriodChange(value: string): void {
    this.period.set(value as DashboardPeriod);
  }

  onStatusChange(value: string): void {
    this.statusFilter.set(value as StatusFilter);
  }

  ngOnInit(): void {
    const firstName = this.auth.currentUser()?.firstName ?? '';
    this.pageContext.set({ title: `Good morning, ${firstName}` });
  }

  ngOnDestroy(): void {
    this.pageContext.clearOverride();
  }

  periodChangeLabel(kind: string): string {
    const p = this.period();
    const label = p === '7d' ? '7-day' : p === '30d' ? '30-day' : p === '90d' ? '90-day' : 'All-time';
    return `${label} ${kind}`;
  }

  private matchesPeriod(booking: Booking, period: DashboardPeriod): boolean {
    if (booking.status === 'confirmed') return isWithinUpcomingPeriod(booking.date, period);
    if (booking.status === 'completed') return isWithinPastPeriod(booking.date, period);
    return isWithinPastPeriod(booking.date, period) || isWithinUpcomingPeriod(booking.date, period);
  }

  formatDay(date: string): string {
    return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'short' });
  }

  formatDateNum(date: string): string {
    return new Date(`${date}T00:00:00`).getDate().toString();
  }

  formatType(type: string): string {
    return type.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  formatStatus(status: string): string {
    return status.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  daysUntil(date: string): string {
    const diff = Math.ceil(
      (new Date(`${date}T00:00:00`).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    return `In ${diff} days`;
  }
}
