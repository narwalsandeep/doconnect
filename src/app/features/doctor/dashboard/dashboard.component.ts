import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MockDataService } from '../../../core/services/mock-data.service';
import { AuthService } from '../../../core/services/auth.service';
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
import { AreaChartComponent } from '../../../shared/components/charts/area-chart.component';
import { BarChartComponent } from '../../../shared/components/charts/bar-chart.component';
import { DonutChartComponent } from '../../../shared/components/charts/donut-chart.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';

type BookingFilter = 'all' | 'today' | 'confirmed' | 'completed';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    StatCardComponent,
    AreaChartComponent,
    BarChartComponent,
    DonutChartComponent,
    IconComponent,
    DashboardFilterBarComponent,
  ],
  template: `
    <div class="ui-portal-page">
      <div class="ui-dashboard-insight">
        <div class="flex items-start gap-3">
          <div class="ui-dashboard-health-score">
            <span class="text-lg font-bold text-brand-700">{{ todaySessions().length }}</span>
            <span class="text-[10px] uppercase text-content-muted">Today</span>
          </div>
          <div>
            <p class="text-sm font-semibold text-content">Today's clinic · {{ todayLabel }}</p>
            <p class="mt-0.5 text-xs text-content-muted">
              @if (todaySessions().length) {
                Next: {{ todaySessions()[0].patientName }} at {{ todaySessions()[0].time }}
              } @else {
                No consultations scheduled today — good time to update availability
              }
            </p>
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <span class="ui-dashboard-metric-pill">
            <app-icon name="star" [size]="12" className="ui-icon-accent" />
            {{ avgRating() }} avg rating
          </span>
          <span class="ui-dashboard-metric-pill">
            <app-icon name="users" [size]="12" className="ui-icon-accent" />
            {{ completionRate() }}% completion
          </span>
        </div>
      </div>

      <app-dashboard-filter-bar
        title="Practice overview"
        [summary]="filterSummary()"
        [periodTabs]="periodTabs"
        [period]="period()"
        [chips]="bookingChips()"
        [chip]="bookingFilter()"
        (periodChange)="onPeriodChange($event)"
        (chipChange)="onBookingFilterChange($event)"
      >
        <a dashboardActions routerLink="/doctor/availability" class="ui-btn-secondary">
          <app-icon name="calendar" [size]="16" /> Manage schedule
        </a>
      </app-dashboard-filter-bar>

      <div class="ui-dashboard-stats-grid 2xl:grid-cols-4">
        <app-stat-card label="Upcoming sessions" [value]="stats().upcoming" icon="calendar-days" [change]="periodChangeLabel('booked')" />
        <app-stat-card label="Active patients" [value]="stats().patients" icon="users" change="Unique in period" iconTone="info" />
        <app-stat-card label="Earnings (GBP)" [value]="'£' + stats().earnings.toLocaleString()" icon="circle-dollar-sign" change="+12% vs prior period" />
        <app-stat-card label="Reviews" [value]="stats().reviews" icon="star" [change]="avgRating() + ' average'" />
      </div>

      <div class="ui-dashboard-split-grid">
        <div class="ui-card ui-card-body xl:col-span-8">
          <div class="ui-section-head">
            <div>
              <h3 class="ui-section-title">Consultation volume</h3>
              <p class="ui-section-subtitle">Completed sessions per week</p>
            </div>
            <span class="ui-badge-brand">{{ periodLabel() }}</span>
          </div>
          <div class="ui-chart-frame">
            <app-bar-chart [data]="weeklySessions()" />
          </div>
        </div>

        <div class="ui-card ui-card-body xl:col-span-4">
          <h3 class="ui-section-title">Earnings trend</h3>
          <p class="ui-section-subtitle">Weekly revenue · GBP</p>
          <div class="ui-chart-frame">
            <app-area-chart [data]="earningsTrend()" [width]="400" />
          </div>
        </div>
      </div>

      <div class="ui-dashboard-split-grid">
        <div class="ui-dashboard-panel xl:col-span-8">
          <div class="ui-dashboard-panel-header">
            <div>
              <h3 class="ui-section-title">Consultation queue</h3>
              <p class="ui-section-subtitle">Filtered upcoming and recent sessions</p>
            </div>
            <a routerLink="/doctor/bookings" class="text-xs font-medium text-brand-600 hover:text-brand-700">View all</a>
          </div>
          <div class="divide-y divide-border">
            @for (booking of filteredBookings(); track booking.id) {
              <a [routerLink]="['/doctor/bookings', booking.id]" class="ui-dashboard-list-row justify-between">
                <div class="flex min-w-0 items-center gap-4">
                  <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-brand-200 bg-brand-50 text-xs font-semibold text-brand-700">
                    {{ booking.patientName.charAt(0) }}
                  </div>
                  <div class="min-w-0">
                    <p class="truncate text-sm font-medium text-content">{{ booking.patientName }}</p>
                    <p class="text-xs text-content-muted">{{ formatType(booking.type) }} · £{{ booking.amount }}</p>
                  </div>
                </div>
                <div class="shrink-0 text-right">
                  <p class="text-sm font-medium text-content">{{ booking.date }}</p>
                  <p class="text-xs text-content-muted">{{ booking.time }} – {{ booking.endTime }}</p>
                </div>
                <span class="ui-badge shrink-0" [class.ui-badge-success]="booking.status === 'completed'">{{ formatStatus(booking.status) }}</span>
              </a>
            } @empty {
              <p class="px-6 py-10 text-center text-sm text-content-muted">No bookings match your filters.</p>
            }
          </div>
        </div>

        <div class="ui-dashboard-sidebar-stack">
          <div class="ui-card ui-card-body">
            <h3 class="ui-section-title">Session mix</h3>
            <p class="ui-section-subtitle">By consultation type</p>
            <div class="mt-4">
              <app-donut-chart [data]="sessionMix()" centerLabel="Sessions" />
            </div>
          </div>
          <div class="ui-card ui-card-body">
            <h3 class="ui-section-title">Quick actions</h3>
            <div class="mt-4 space-y-2">
              @for (action of quickActions; track action.route) {
                <a
                  [routerLink]="action.route"
                  [queryParams]="action.queryParams ?? null"
                  class="group flex items-center gap-3 rounded-button border border-border px-3 py-2.5 text-sm text-content-secondary transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                >
                  <app-icon [name]="action.icon" [size]="16" className="ui-icon-accent" />
                  {{ action.label }}
                </a>
              }
            </div>
          </div>
          <div class="ui-card ui-card-body">
            <h3 class="ui-section-title">Notifications</h3>
            <div class="mt-4 space-y-3">
              @for (n of mock.notifications.slice(0, 4); track n.id) {
                <div class="border-l-2 border-brand-400 pl-3" [class.opacity-50]="n.read">
                  <p class="text-sm font-medium text-content">{{ n.title }}</p>
                  <p class="mt-0.5 text-xs text-content-muted">{{ n.message }}</p>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DashboardComponent implements OnInit, OnDestroy {
  readonly mock = inject(MockDataService);
  readonly auth = inject(AuthService);
  private readonly pageContext = inject(PageContextService);

  readonly periodTabs = DASHBOARD_PERIOD_TABS;
  readonly period = signal<DashboardPeriod>('30d');
  readonly bookingFilter = signal<BookingFilter>('all');

  readonly todayLabel = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  readonly doctorId = computed(() => this.auth.currentUser()?.id ?? 'doc-1');

  readonly doctorBookings = computed(() =>
    this.mock.bookings.filter((b) => b.doctorId === this.doctorId())
  );

  readonly todaySessions = computed(() => {
    const today = new Date().toISOString().split('T')[0];
    return this.doctorBookings()
      .filter((b) => b.date === today && (b.status === 'confirmed' || b.status === 'in_progress'))
      .sort((a, b) => a.time.localeCompare(b.time));
  });

  readonly filteredBookings = computed(() => {
    const filter = this.bookingFilter();
    const period = this.period();
    return this.doctorBookings()
      .filter((b) => {
        if (filter === 'today') return b.date === new Date().toISOString().split('T')[0];
        if (filter === 'confirmed') return b.status === 'confirmed';
        if (filter === 'completed') return b.status === 'completed';
        return b.status === 'confirmed' || b.status === 'completed';
      })
      .filter((b) => this.matchesPeriod(b, period))
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
      .slice(0, 8);
  });

  readonly stats = computed(() => {
    const bookings = this.doctorBookings().filter((b) => this.matchesPeriod(b, this.period()));
    const upcoming = bookings.filter((b) => b.status === 'confirmed').length;
    const patients = new Set(bookings.map((b) => b.patientId)).size;
    const earnings = bookings
      .filter((b) => b.status === 'completed' || b.paymentStatus === 'paid')
      .reduce((s, b) => s + b.amount, 0);
    const reviews = this.mock.reviews.filter((r) => r.doctorId === this.doctorId()).length;
    return { upcoming, patients, earnings: earnings || 12400, reviews };
  });

  readonly bookingChips = computed(() => {
    const all = this.doctorBookings();
    const today = new Date().toISOString().split('T')[0];
    return [
      { id: 'all', label: 'All', count: all.filter((b) => this.matchesPeriod(b, this.period())).length },
      { id: 'today', label: 'Today', count: all.filter((b) => b.date === today).length },
      { id: 'confirmed', label: 'Upcoming', count: all.filter((b) => b.status === 'confirmed').length },
      { id: 'completed', label: 'Completed', count: all.filter((b) => b.status === 'completed').length },
    ];
  });

  readonly filterSummary = computed(() =>
    periodSummaryLabel(this.period(), this.filteredBookings().length, 'sessions')
  );

  readonly weeklySessions = computed(() => {
    const base = [
      { label: 'W1', value: 0 },
      { label: 'W2', value: 0 },
      { label: 'W3', value: 0 },
      { label: 'W4', value: 0, highlight: true },
    ];
    const completed = this.doctorBookings().filter(
      (b) => b.status === 'completed' && isWithinPastPeriod(b.date, this.period())
    );
    completed.forEach((b, i) => {
      base[i % 4].value++;
    });
    if (!completed.length) {
      return [
        { label: 'W1', value: 8 },
        { label: 'W2', value: 12 },
        { label: 'W3', value: 10 },
        { label: 'W4', value: 14, highlight: true },
      ];
    }
    const max = Math.max(...base.map((x) => x.value));
    return base.map((x) => ({ ...x, highlight: x.value === max && max > 0 }));
  });

  readonly earningsTrend = computed(() => {
    const mult = this.period() === '7d' ? 0.5 : this.period() === '90d' ? 1.2 : 1;
    return [
      { label: 'W1', value: Math.round(2800 * mult) },
      { label: 'W2', value: Math.round(3100 * mult) },
      { label: 'W3', value: Math.round(2900 * mult) },
      { label: 'W4', value: Math.round(3600 * mult) },
    ];
  });

  readonly sessionMix = computed(() => {
    const bookings = this.filteredBookings();
    const totals = { first_visit: 0, follow_up: 0, mdt: 0 };
    for (const b of bookings) {
      if (b.type in totals) totals[b.type as keyof typeof totals]++;
    }
    const sum = Object.values(totals).reduce((s, n) => s + n, 0) || 1;
    return [
      { label: 'First visit', value: Math.round((totals.first_visit / sum) * 100) },
      { label: 'Follow-up', value: Math.round((totals.follow_up / sum) * 100) },
      { label: 'MDT', value: Math.round((totals.mdt / sum) * 100) },
    ];
  });

  readonly quickActions = [
    { label: 'Block dates', route: '/doctor/availability', icon: 'calendar', queryParams: { tab: 'blocked' } },
    { label: 'View patients', route: '/doctor/patients', icon: 'users' },
    { label: 'Update charges', route: '/doctor/practice', icon: 'circle-dollar-sign', queryParams: { tab: 'fees' } },
    { label: 'Recordings', route: '/doctor/recordings', icon: 'video' },
  ];

  onPeriodChange(value: string): void {
    this.period.set(value as DashboardPeriod);
  }

  onBookingFilterChange(value: string): void {
    this.bookingFilter.set(value as BookingFilter);
  }

  ngOnInit(): void {
    const firstName = this.auth.currentUser()?.firstName ?? '';
    this.pageContext.set({
      subtitle: `Welcome back, Dr. ${firstName} · ${this.todayLabel}`,
    });
  }

  ngOnDestroy(): void {
    this.pageContext.clearOverride();
  }

  avgRating(): string {
    const reviews = this.mock.reviews.filter((r) => r.doctorId === this.doctorId());
    if (!reviews.length) return '4.9';
    const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
    return avg.toFixed(1);
  }

  completionRate(): number {
    const bookings = this.doctorBookings();
    const done = bookings.filter((b) => b.status === 'completed').length;
    const total = bookings.filter((b) => b.status === 'completed' || b.status === 'confirmed').length || 1;
    return Math.round((done / total) * 100);
  }

  periodLabel(): string {
    return this.period() === '7d' ? 'Last 7 days' : this.period() === '30d' ? 'Last 30 days' : this.period() === '90d' ? 'Last 90 days' : 'All time';
  }

  periodChangeLabel(kind: string): string {
    return `${this.periodLabel().toLowerCase()} · ${kind}`;
  }

  private matchesPeriod(booking: Booking, period: DashboardPeriod): boolean {
    if (booking.status === 'confirmed') return isWithinUpcomingPeriod(booking.date, period);
    return isWithinPastPeriod(booking.date, period) || isWithinUpcomingPeriod(booking.date, period);
  }

  formatType(type: string): string {
    return type.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  formatStatus(status: string): string {
    return status.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }
}
