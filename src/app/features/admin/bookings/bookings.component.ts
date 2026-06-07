import { Component, inject } from '@angular/core';
import { MockDataService } from '../../../core/services/mock-data.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { DataTableComponent, TableColumn } from '../../../shared/components/data-table/data-table.component';
import { TableFilterDef } from '../../../shared/components/table-toolbar/table-toolbar.component';
import { allFilterOption } from '../../../shared/components/table-toolbar/table-filter.util';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [PageHeaderComponent, DataTableComponent],
  template: `
    <div class="ui-portal-page">
      <app-page-header
        [breadcrumbs]="[{ label: 'Admin', route: '/admin/dashboard' }, { label: 'Bookings' }]"
      >
        <span class="text-sm text-content-muted">{{ mock.bookings.length }} total</span>
      </app-page-header>

      <app-data-table
        [columns]="columns"
        [data]="tableData"
        searchPlaceholder="Search bookings..."
        [filters]="filters"
      />
    </div>
  `,
})
export class BookingsComponent {
  readonly mock = inject(MockDataService);

  readonly columns: TableColumn[] = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'patientName', label: 'Patient', sortable: true },
    { key: 'doctorName', label: 'Doctor', sortable: true },
    { key: 'dateTime', label: 'Date & Time', sortable: true },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'amount', label: 'Amount', sortable: true },
    { key: 'paymentStatus', label: 'Payment', sortable: true },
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
        { value: 'pending payment', label: 'Pending Payment' },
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
        { value: 'follow up', label: 'Follow-up' },
        { value: 'mdt', label: 'MDT' },
      ],
    },
    {
      key: 'payment',
      label: 'Payment',
      placeholder: 'All payments',
      field: '_payment',
      options: [
        allFilterOption('All payments'),
        { value: 'paid', label: 'Paid' },
        { value: 'pending', label: 'Pending' },
        { value: 'refunded', label: 'Refunded' },
      ],
    },
  ];

  readonly tableData = this.mock.bookings.map((b) => ({
    id: b.id.toUpperCase(),
    patientName: b.patientName,
    doctorName: b.doctorName,
    dateTime: `${b.date} ${b.time}`,
    type: b.type.replace('_', ' '),
    status: b.status.replace('_', ' '),
    amount: `${b.currency} ${b.amount}`,
    paymentStatus: b.paymentStatus,
    _status: b.status.replace('_', ' ').toLowerCase(),
    _type: b.type.replace('_', ' ').toLowerCase(),
    _payment: b.paymentStatus.toLowerCase(),
  }));
}
