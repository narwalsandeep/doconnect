import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { DataTableComponent, TableColumn } from '../../../shared/components/data-table/data-table.component';
import { TableFilterDef } from '../../../shared/components/table-toolbar/table-toolbar.component';
import { allFilterOption } from '../../../shared/components/table-toolbar/table-filter.util';
import { TabsComponent } from '../../../shared/components/tabs/tabs.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { BookingCalendarComponent } from '../../../shared/components/booking-calendar/booking-calendar.component';
import { formatBookingStatus, formatBookingType } from '../../../shared/utils/booking-calendar.util';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [RouterLink, PageHeaderComponent, DataTableComponent, TabsComponent, IconComponent, BookingCalendarComponent],
  template: `
    <div class="ui-portal-page">
      <app-page-header>
        <a routerLink="/doctor/availability" class="ui-btn-secondary">
          <app-icon name="calendar" [size]="16" /> Manage Availability
        </a>
      </app-page-header>

      <app-tabs [tabs]="viewTabs" [active]="view()" (tabChange)="onViewChange($event)" />

      @if (view() === 'table') {
        <app-data-table
          class="block"
          [columns]="columns"
          [data]="rows"
          searchPlaceholder="Search bookings..."
          [filters]="filters"
          (rowClick)="onRowClick($event)"
        />
      }

      @if (view() === 'calendar') {
        <app-booking-calendar
          class="block"
          [bookings]="doctorBookings()"
          detailRoute="/doctor/bookings"
          counterpartyField="patientName"
        />
      }
    </div>
  `,
})
export class BookingsComponent implements OnInit {
  private readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly doctorId = computed(() => this.auth.currentUser()?.id ?? 'doc-1');
  readonly view = signal<'table' | 'calendar'>('calendar');

  readonly viewTabs = [
    { id: 'calendar', label: 'Calendar', icon: 'calendar' },
    { id: 'table', label: 'List View', icon: 'list' },
  ];

  readonly columns: TableColumn[] = [
    { key: 'id', label: 'Booking ID', sortable: true },
    { key: 'patient', label: 'Patient', sortable: true },
    { key: 'date', label: 'Date', sortable: true },
    { key: 'time', label: 'Time', sortable: true },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'amount', label: 'Amount', sortable: true },
  ];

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

  rows: Record<string, unknown>[] = [];

  readonly doctorBookings = computed(() =>
    this.mock.bookings.filter((b) => b.doctorId === this.doctorId()),
  );

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const v = params['view'];
      if (v === 'table' || v === 'calendar') {
        this.view.set(v);
      }
    });
    this.loadRows();
  }

  onViewChange(id: string): void {
    this.view.set(id as 'table' | 'calendar');
  }

  private loadRows(): void {
    this.rows = this.doctorBookings().map((b) => ({
      id: b.id.toUpperCase(),
      patient: b.patientName,
      date: b.date,
      time: `${b.time} – ${b.endTime}`,
      type: formatBookingType(b.type),
      status: formatBookingStatus(b.status),
      amount: `${b.currency} ${b.amount}`,
      _status: formatBookingStatus(b.status).toLowerCase(),
      _type: formatBookingType(b.type).toLowerCase(),
      _rawId: b.id,
    }));
  }

  onRowClick(row: Record<string, unknown>): void {
    this.router.navigate(['/doctor/bookings', row['_rawId']]);
  }
}
