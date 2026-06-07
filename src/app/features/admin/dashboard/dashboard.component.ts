import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MockDataService } from '../../../core/services/mock-data.service';
import {
  DashboardPeriod,
  DASHBOARD_PERIOD_TABS,
  periodSummaryLabel,
} from '../../../core/utils/dashboard-period.util';
import { DashboardFilterBarComponent } from '../../../shared/components/dashboard/dashboard-filter-bar/dashboard-filter-bar.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { AreaChartComponent } from '../../../shared/components/charts/area-chart.component';
import { BarChartComponent } from '../../../shared/components/charts/bar-chart.component';
import { DonutChartComponent } from '../../../shared/components/charts/donut-chart.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';

type ActivityFilter = 'all' | 'signup' | 'booking' | 'review';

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
      @if (stats().pendingApprovals || stats().pendingReviews) {
        <div class="ui-dashboard-insight ui-dashboard-insight-warning">
          <div class="flex items-start gap-3">
            <app-icon name="info" [size]="20" className="text-warning" />
            <div>
              <p class="text-sm font-semibold text-content">Action required</p>
              <p class="mt-0.5 text-xs text-content-muted">
                {{ stats().pendingApprovals }} signup{{ stats().pendingApprovals === 1 ? '' : 's' }} and
                {{ stats().pendingReviews }} review{{ stats().pendingReviews === 1 ? '' : 's' }} awaiting moderation
              </p>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            <a routerLink="/admin/signups" class="ui-btn-secondary text-xs">Review signups</a>
            <a routerLink="/admin/reviews" class="ui-btn-primary text-xs">Moderate reviews</a>
          </div>
        </div>
      }

      <app-dashboard-filter-bar
        title="Platform metrics"
        [summary]="filterSummary()"
        [periodTabs]="periodTabs"
        [period]="period()"
        [chips]="activityChips()"
        [chip]="activityFilter()"
        (periodChange)="onPeriodChange($event)"
        (chipChange)="onActivityFilterChange($event)"
      >
        <a dashboardActions routerLink="/admin/reports" class="ui-btn-secondary">
          <app-icon name="bar-chart-3" [size]="16" /> Full reports
        </a>
      </app-dashboard-filter-bar>

      <div class="ui-dashboard-stats-grid">
        <app-stat-card label="Active doctors" [value]="stats().doctors" icon="stethoscope" change="+2 this month" />
        <app-stat-card label="Patients" [value]="stats().patients" icon="users-round" change="+18 this month" />
        <app-stat-card label="Bookings" [value]="stats().bookings" icon="calendar-days" [change]="periodChangeLabel('bookings')" />
        <app-stat-card label="Revenue (GBP)" [value]="'£' + revenueDisplay().toLocaleString()" icon="wallet" change="+12.4% MoM" />
        <app-stat-card
          label="Pending signups"
          [value]="stats().pendingApprovals"
          icon="user-check"
          change="Needs review"
          iconTone="danger"
          [changePositive]="false"
        />
        <app-stat-card
          label="Pending reviews"
          [value]="stats().pendingReviews"
          icon="star"
          change="Moderation queue"
          iconTone="danger"
          [changePositive]="false"
        />
      </div>

      <div class="ui-dashboard-split-grid">
        <div class="ui-card ui-card-body xl:col-span-8">
          <div class="ui-section-head">
            <div>
              <h3 class="ui-section-title">Revenue trend</h3>
              <p class="ui-section-subtitle">Monthly gross revenue · GBP equivalent</p>
            </div>
            <div class="flex items-center gap-2">
              <span class="ui-dashboard-metric-pill">
                <app-icon name="trending-up" [size]="12" className="text-brand-600" />
                {{ platformHealth() }}% health
              </span>
              <span class="ui-badge-brand">{{ periodLabel() }}</span>
            </div>
          </div>
          <div class="ui-chart-frame">
            <app-area-chart [data]="revenueTrend()" />
          </div>
        </div>

        <div class="ui-card ui-card-body xl:col-span-4">
          <h3 class="ui-section-title">Booking status</h3>
          <p class="ui-section-subtitle">Distribution in selected period</p>
          <div class="mt-3">
            <app-donut-chart [data]="bookingMix()" centerLabel="Bookings" />
          </div>
          <div class="mt-3 grid grid-cols-3 gap-2 text-center">
            @for (item of bookingMix(); track item.label) {
              <div class="rounded-button border border-border bg-surface-secondary px-2 py-2">
                <p class="text-lg font-semibold text-content">{{ item.value }}%</p>
                <p class="text-[10px] text-content-muted">{{ item.label }}</p>
              </div>
            }
          </div>
        </div>
      </div>

      <div class="ui-dashboard-split-grid">
        <div class="ui-card ui-card-body xl:col-span-7">
          <div class="ui-section-head">
            <div>
              <h3 class="ui-section-title">Consultations by month</h3>
              <p class="ui-section-subtitle">Completed sessions</p>
            </div>
          </div>
          <div class="ui-chart-frame">
            <app-bar-chart [data]="consultationBars()" />
          </div>
        </div>

        <div class="ui-dashboard-panel xl:col-span-5">
          <div class="ui-dashboard-panel-header">
            <div>
              <h3 class="ui-section-title">Recent activity</h3>
              <p class="ui-section-subtitle">Filtered platform events</p>
            </div>
            <a routerLink="/admin/audit-log" class="text-xs font-medium text-brand-600 hover:text-brand-700">View all</a>
          </div>
          <div class="divide-y divide-border px-1">
            @for (log of filteredActivity(); track log.id) {
              <div class="flex items-start gap-3 px-4 py-3 sm:px-5">
                <div class="ui-activity-icon">
                  <app-icon [name]="activityIcon(log.action)" [size]="14" className="ui-icon-accent" />
                </div>
                <div class="min-w-0 flex-1">
                  <p class="text-sm text-content-secondary">
                    <span class="font-medium text-content">{{ log.user }}</span>
                    {{ log.action.toLowerCase() }}
                    <span class="text-content">{{ log.entity }}</span>
                  </p>
                  <p class="mt-1 text-xs text-content-muted">{{ log.timestamp }}</p>
                </div>
              </div>
            } @empty {
              <p class="px-6 py-8 text-center text-sm text-content-muted">No activity for this filter.</p>
            }
          </div>
        </div>
      </div>

      <div class="ui-dashboard-quick-grid">
        @for (action of quickActions(); track action.route) {
          <a [routerLink]="action.route" class="ui-quick-action-card group">
            <div class="ui-quick-action-icon">
              <app-icon [name]="action.icon" [size]="18" className="ui-icon-accent" />
            </div>
            <div>
              <p class="text-sm font-medium text-content">{{ action.label }}</p>
              <p class="text-xs text-content-muted">{{ action.desc }}</p>
            </div>
          </a>
        }
      </div>
    </div>
  `,
})
export class DashboardComponent {
  private readonly mock = inject(MockDataService);

  readonly periodTabs = DASHBOARD_PERIOD_TABS;
  readonly period = signal<DashboardPeriod>('30d');
  readonly activityFilter = signal<ActivityFilter>('all');

  readonly stats = computed(() => this.mock.getDashboardStats('admin' as const));

  readonly activityChips = computed(() => {
    const logs = this.mock.auditLogs;
    return [
      { id: 'all', label: 'All', count: logs.length },
      { id: 'signup', label: 'Signups', count: logs.filter((l) => l.action.includes('Approved') || l.action.includes('Signup')).length },
      { id: 'booking', label: 'Bookings', count: logs.filter((l) => l.action.includes('Booking') || l.action.includes('Created')).length },
      { id: 'review', label: 'Reviews', count: logs.filter((l) => l.action.includes('Review')).length },
    ];
  });

  readonly filteredActivity = computed(() => {
    const filter = this.activityFilter();
    return this.mock.auditLogs
      .filter((log) => {
        if (filter === 'signup') return log.action.includes('Approved') || log.entity.toLowerCase().includes('signup');
        if (filter === 'booking') return log.action.includes('Booking') || log.action.includes('Created');
        if (filter === 'review') return log.action.includes('Review');
        return true;
      })
      .slice(0, 6);
  });

  readonly filterSummary = computed(() =>
    periodSummaryLabel(this.period(), this.filteredActivity().length, 'events')
  );

  readonly revenueDisplay = computed(() => {
    const base = this.stats().revenue;
    const mult = this.period() === '7d' ? 0.25 : this.period() === '90d' ? 1.15 : 1;
    return Math.round(base * mult);
  });

  readonly platformHealth = computed(() => {
    const pending = this.stats().pendingApprovals + this.stats().pendingReviews;
    return Math.max(72, 98 - pending * 4);
  });

  readonly revenueTrend = computed(() => {
    const mult = this.period() === '7d' ? 0.6 : this.period() === '90d' ? 1.1 : 1;
    return [
      { label: 'Jan', value: Math.round(18200 * mult) },
      { label: 'Feb', value: Math.round(21400 * mult) },
      { label: 'Mar', value: Math.round(19800 * mult) },
      { label: 'Apr', value: Math.round(24100 * mult) },
      { label: 'May', value: Math.round(26200 * mult) },
      { label: 'Jun', value: Math.round(28450 * mult) },
    ];
  });

  readonly bookingMix = computed(() => {
    const confirmed = this.mock.bookings.filter((b) => b.status === 'confirmed').length;
    const completed = this.mock.bookings.filter((b) => b.status === 'completed').length;
    const cancelled = this.mock.bookings.filter((b) => b.status === 'cancelled').length;
    const total = confirmed + completed + cancelled || 1;
    return [
      { label: 'Confirmed', value: Math.round((confirmed / total) * 100) },
      { label: 'Completed', value: Math.round((completed / total) * 100) },
      { label: 'Cancelled', value: Math.round((cancelled / total) * 100) },
    ];
  });

  readonly consultationBars = computed(() => {
    const mult = this.period() === '7d' ? 0.5 : this.period() === '90d' ? 1.15 : 1;
    const bars = [
      { label: 'Jan', value: Math.round(42 * mult) },
      { label: 'Feb', value: Math.round(56 * mult) },
      { label: 'Mar', value: Math.round(48 * mult) },
      { label: 'Apr', value: Math.round(61 * mult) },
      { label: 'May', value: Math.round(73 * mult) },
      { label: 'Jun', value: Math.round(68 * mult) },
    ];
    const max = Math.max(...bars.map((b) => b.value));
    return bars.map((b) => ({ ...b, highlight: b.value === max }));
  });

  readonly quickActions = computed(() => [
    { label: 'Approve signups', desc: `${this.stats().pendingApprovals} pending`, route: '/admin/signups', icon: 'user-check' },
    { label: 'Manage doctors', desc: `${this.stats().doctors} active`, route: '/admin/doctors', icon: 'stethoscope' },
    { label: 'Review queue', desc: `${this.stats().pendingReviews} pending`, route: '/admin/reviews', icon: 'star' },
    { label: 'Process payouts', desc: '4 due', route: '/admin/payouts', icon: 'wallet' },
  ]);

  onPeriodChange(value: string): void {
    this.period.set(value as DashboardPeriod);
  }

  onActivityFilterChange(value: string): void {
    this.activityFilter.set(value as ActivityFilter);
  }

  periodLabel(): string {
    const p = this.period();
    if (p === '7d') return 'Last 7 days';
    if (p === '90d') return 'Last 90 days';
    if (p === 'all') return 'All time';
    return 'Last 30 days';
  }

  periodChangeLabel(kind: string): string {
    return `${this.periodLabel().toLowerCase()} · ${kind}`;
  }

  activityIcon(action: string): string {
    if (action.includes('Approved')) return 'check';
    if (action.includes('Created')) return 'plus';
    if (action.includes('Cancelled')) return 'x';
    if (action.includes('Review')) return 'star';
    return 'activity';
  }
}
