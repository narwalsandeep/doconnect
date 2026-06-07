import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { DataTableComponent, TableColumn } from '../../../shared/components/data-table/data-table.component';
import { TableFilterDef } from '../../../shared/components/table-toolbar/table-toolbar.component';
import { allFilterOption } from '../../../shared/components/table-toolbar/table-filter.util';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { TabsComponent } from '../../../shared/components/tabs/tabs.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { BookingCalendarComponent } from '../../../shared/components/booking-calendar/booking-calendar.component';
import { formatBookingStatus, formatBookingType } from '../../../shared/utils/booking-calendar.util';

@Component({
  selector: 'app-patient-appointments',
  standalone: true,
  imports: [RouterLink, PageHeaderComponent, DataTableComponent, TabsComponent, IconComponent, BookingCalendarComponent],
  template: `
    <div class="ui-portal-page">
      <app-page-header>
        <a routerLink="/patient/search" class="ui-btn-primary">
          <app-icon name="plus" [size]="16" /> Book New
        </a>
      </app-page-header>

      <app-tabs
        [tabs]="viewTabs"
        [active]="view()"
        (tabChange)="onViewChange($event)"
      />

      @if (view() === 'table') {
        <app-data-table
          class="block"
          [columns]="columns"
          [data]="tableData()"
          searchPlaceholder="Search appointments..."
          [filters]="filters"
          (rowClick)="onRowClick($event)"
        />
      }

      @if (view() === 'calendar') {
        <app-booking-calendar
          class="block"
          [bookings]="appointments()"
          detailRoute="/patient/appointments"
          counterpartyField="doctorName"
        />
      }
    </div>
  `,
})
export class AppointmentsComponent implements OnInit {
  private readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly view = signal<'table' | 'calendar'>('calendar');

  readonly viewTabs = [
    { id: 'calendar', label: 'Calendar', icon: 'calendar' },
    { id: 'table', label: 'List View', icon: 'list' },
  ];

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const v = params['view'];
      if (v === 'table' || v === 'calendar') {
        this.view.set(v);
      }
    });
  }

  readonly patientId = computed(() => this.auth.currentUser()?.id ?? 'pat-1');

  readonly appointments = computed(() =>
    this.mock.bookings.filter((b) => b.patientId === this.patientId())
  );

  readonly filters: TableFilterDef[] = [
    {
      key: 'status',
      label: 'Status',
      placeholder: 'All statuses',
      field: '_status',
      options: [
        allFilterOption('All statuses'),
        { value: 'confirmed', label: 'Confirmed' },
        { value: 'completed', label: 'Completed' },
        { value: 'cancelled', label: 'Cancelled' },
      ],
    },
    {
      key: 'type',
      label: 'Type',
      placeholder: 'All types',
      field: '_type',
      options: [
        allFilterOption('All types'),
        { value: 'first visit', label: 'First Visit' },
        { value: 'follow-up', label: 'Follow-up' },
        { value: 'mdt', label: 'MDT' },
      ],
    },
  ];

  readonly columns: TableColumn[] = [
    { key: 'date', label: 'Date', sortable: true },
    { key: 'time', label: 'Time', sortable: true },
    { key: 'doctorName', label: 'Doctor', sortable: true },
    { key: 'type', label: 'Type' },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'amount', label: 'Amount' },
  ];

  readonly tableData = computed(() =>
    this.appointments().map((b) => ({
      id: b.id,
      date: this.formatDate(b.date),
      time: `${b.time} – ${b.endTime}`,
      doctorName: b.doctorName,
      type: formatBookingType(b.type),
      status: formatBookingStatus(b.status),
      amount: `${b.currency} ${b.amount}`,
      _status: formatBookingStatus(b.status).toLowerCase(),
      _type: formatBookingType(b.type).toLowerCase(),
    }))
  );

  onViewChange(id: string): void {
    this.view.set(id as 'table' | 'calendar');
  }

  onRowClick(row: Record<string, unknown>): void {
    this.router.navigate(['/patient/appointments', row['id']]);
  }

  formatDate(date: string): string {
    return new Date(date + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }
}
