import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { TableFilterDef } from '../../../shared/components/table-toolbar/table-toolbar.component';
import { TableSectionComponent } from '../../../shared/components/table-section/table-section.component';
import { allFilterOption, applyTableFilters, createFilterValues } from '../../../shared/components/table-toolbar/table-filter.util';

type ReportPeriod = 'week' | 'month' | 'quarter' | 'year';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [FormsModule, PageHeaderComponent, StatCardComponent, TableSectionComponent],
  template: `
    <div class="ui-portal-page">
      <app-page-header
        [breadcrumbs]="[{ label: 'Admin', route: '/admin/dashboard' }, { label: 'Reports' }]"
      >
        <select class="ui-input w-auto" [(ngModel)]="period" (ngModelChange)="onPeriodChange()">
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="quarter">This Quarter</option>
          <option value="year">This Year</option>
        </select>
      </app-page-header>

      <div class="ui-dashboard-stats-grid 2xl:grid-cols-4">
        <app-stat-card label="Total Revenue" [value]="'£' + report.totalRevenue.toLocaleString()" icon="wallet" />
        <app-stat-card label="Platform Fee" [value]="'£' + report.platformFee.toLocaleString()" icon="landmark" />
        <app-stat-card label="Doctor Payouts" [value]="'£' + report.doctorPayouts.toLocaleString()" icon="stethoscope" />
        <app-stat-card
          label="Transactions"
          [value]="report.transactions"
          icon="bar-chart-3"
          [change]="report.changeLabel"
          [changePositive]="report.changePositive"
        />
      </div>

      <div class="ui-detail-grid">
        <div class="ui-card ui-card-body lg:col-span-2">
          <h3 class="font-semibold text-content">Revenue Over Time</h3>
          <p class="mt-1 text-sm text-content-muted">{{ periodLabel }}</p>
          <div class="mt-6 flex items-end justify-between gap-3" style="height: 220px">
            @for (bar of chartData; track bar.label) {
              <div class="flex flex-1 flex-col items-center gap-2">
                <span class="text-xs font-medium text-content-secondary">£{{ bar.value }}</span>
                <div
                  class="w-full rounded-t-md"
                  [class.ui-chart-bar]="bar.height === maxChartHeight"
                  [class.ui-chart-bar-muted]="bar.height !== maxChartHeight"
                  [style.height.%]="bar.height"
                ></div>
                <span class="text-xs text-content-muted">{{ bar.label }}</span>
              </div>
            }
          </div>
        </div>

        <div class="ui-card ui-card-body">
          <h3 class="font-semibold text-content">Revenue Breakdown</h3>
          <dl class="mt-4 space-y-4">
            @for (item of breakdown; track item.label) {
              <div>
                <div class="flex justify-between text-sm">
                  <dt class="text-content-muted">{{ item.label }}</dt>
                  <dd class="font-medium">£{{ item.value.toLocaleString() }}</dd>
                </div>
                <div class="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-tertiary">
                  <div class="h-full rounded-full ui-chart-bar" [style.width.%]="item.percent"></div>
                </div>
              </div>
            }
          </dl>
          <button type="button" class="ui-btn-secondary mt-6 w-full" (click)="exportReport()">Export CSV</button>
        </div>
      </div>

      <div>
        <h3 class="font-semibold text-content">Top Doctors by Revenue</h3>
        <app-table-section
          class="mt-4"
          searchPlaceholder="Search doctors..."
          [filters]="doctorTableFilters"
          [(search)]="doctorSearchTerm"
          [filterValues]="doctorFilterValues"
          (filterValuesChange)="doctorFilterValues = $event"
        >
          <table class="ui-table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Bookings</th>
                <th>Revenue (GBP)</th>
                <th>Platform Fee</th>
              </tr>
            </thead>
            <tbody>
              @for (row of filteredTopDoctors; track row.name) {
                <tr>
                  <td class="font-medium">{{ row.name }}</td>
                  <td>{{ row.bookings }}</td>
                  <td>£{{ row.revenue.toLocaleString() }}</td>
                  <td>£{{ row.fee.toLocaleString() }}</td>
                </tr>
              }
            </tbody>
          </table>
        </app-table-section>
      </div>
    </div>
  `,
})
export class ReportsComponent {
  private readonly mock = inject(MockDataService);
  private readonly toast = inject(ToastService);

  period: ReportPeriod = 'month';
  doctorSearchTerm = '';

  readonly doctorTableFilters: TableFilterDef[] = [
    {
      key: 'bookings',
      label: 'Bookings',
      placeholder: 'All volumes',
      field: '_bookingsTier',
      options: [
        allFilterOption('All volumes'),
        { value: 'high', label: 'High (20+)' },
        { value: 'medium', label: 'Medium (10–19)' },
        { value: 'low', label: 'Low (under 10)' },
      ],
    },
  ];

  doctorFilterValues = createFilterValues(this.doctorTableFilters);

  readonly reportData: Record<ReportPeriod, { totalRevenue: number; platformFee: number; doctorPayouts: number; transactions: number; changeLabel: string; changePositive: boolean }> = {
    week: { totalRevenue: 4820, platformFee: 724, doctorPayouts: 4096, transactions: 18, changeLabel: '+8% vs last week', changePositive: true },
    month: { totalRevenue: 28450, platformFee: 4268, doctorPayouts: 24182, transactions: 96, changeLabel: '+12% vs last month', changePositive: true },
    quarter: { totalRevenue: 78200, platformFee: 11730, doctorPayouts: 66470, transactions: 278, changeLabel: '+15% vs last quarter', changePositive: true },
    year: { totalRevenue: 312400, platformFee: 46860, doctorPayouts: 265540, transactions: 1124, changeLabel: '+22% vs last year', changePositive: true },
  };

  readonly chartByPeriod: Record<ReportPeriod, { label: string; value: number; height: number }[]> = {
    week: [
      { label: 'Mon', value: 620, height: 55 },
      { label: 'Tue', value: 840, height: 75 },
      { label: 'Wed', value: 710, height: 63 },
      { label: 'Thu', value: 920, height: 82 },
      { label: 'Fri', value: 1100, height: 100 },
      { label: 'Sat', value: 480, height: 43 },
      { label: 'Sun', value: 350, height: 32 },
    ],
    month: [
      { label: 'W1', value: 5200, height: 55 },
      { label: 'W2', value: 6800, height: 72 },
      { label: 'W3', value: 7400, height: 78 },
      { label: 'W4', value: 9050, height: 100 },
    ],
    quarter: [
      { label: 'Apr', value: 22400, height: 62 },
      { label: 'May', value: 26800, height: 74 },
      { label: 'Jun', value: 29000, height: 80 },
    ],
    year: [
      { label: 'Jan', value: 18200, height: 45 },
      { label: 'Feb', value: 22400, height: 55 },
      { label: 'Mar', value: 25100, height: 62 },
      { label: 'Apr', value: 26800, height: 66 },
      { label: 'May', value: 28450, height: 70 },
      { label: 'Jun', value: 31200, height: 77 },
      { label: 'Jul', value: 29800, height: 74 },
      { label: 'Aug', value: 32100, height: 80 },
      { label: 'Sep', value: 30500, height: 76 },
      { label: 'Oct', value: 33400, height: 83 },
      { label: 'Nov', value: 35200, height: 88 },
      { label: 'Dec', value: 40250, height: 100 },
    ],
  };

  report = this.reportData.month;
  chartData = this.chartByPeriod.month;

  get periodLabel(): string {
    const labels: Record<ReportPeriod, string> = {
      week: 'Daily revenue this week',
      month: 'Weekly revenue this month',
      quarter: 'Monthly revenue this quarter',
      year: 'Monthly revenue this year',
    };
    return labels[this.period];
  }

  get maxChartHeight(): number {
    return Math.max(...this.chartData.map((b) => b.height), 0);
  }

  get breakdown() {
    const total = this.report.totalRevenue;
    return [
      { label: 'First Visits', value: Math.round(total * 0.52), percent: 52 },
      { label: 'Follow-ups', value: Math.round(total * 0.31), percent: 31 },
      { label: 'MDT Consultations', value: Math.round(total * 0.17), percent: 17 },
    ];
  }

  get topDoctors() {
    return this.mock.doctors
      .filter((d) => d.isActive)
      .slice(0, 5)
      .map((d, i) => {
        const bookings = 28 - i * 4;
        return {
          name: `Dr. ${d.firstName} ${d.lastName}`,
          bookings,
          revenue: 8400 - i * 1200,
          fee: Math.round((8400 - i * 1200) * 0.15),
          _bookingsTier: bookings >= 20 ? 'high' : bookings >= 10 ? 'medium' : 'low',
        };
      });
  }

  get filteredTopDoctors() {
    const rows = this.topDoctors.map((r) => ({
      ...r,
      search: `${r.name} ${r.bookings} ${r.revenue}`,
    }));
    return applyTableFilters(rows, this.doctorSearchTerm, this.doctorFilterValues, this.doctorTableFilters);
  }

  onPeriodChange(): void {
    this.report = this.reportData[this.period];
    this.chartData = this.chartByPeriod[this.period];
    this.toast.show(`Report updated for ${this.periodLabel.toLowerCase()}`, 'info');
  }

  exportReport(): void {
    this.toast.success('Revenue report exported to CSV');
  }
}
