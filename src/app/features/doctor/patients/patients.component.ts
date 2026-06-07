import { Component, computed, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { DataTableComponent, TableColumn } from '../../../shared/components/data-table/data-table.component';
import { TableFilterDef } from '../../../shared/components/table-toolbar/table-toolbar.component';
import { allFilterOption } from '../../../shared/components/table-toolbar/table-filter.util';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [DataTableComponent],
  template: `
    <div class="ui-portal-page">
      <app-data-table
        [columns]="columns"
        [data]="rows"
        searchPlaceholder="Search patients..."
        [filters]="filters"
        (rowClick)="onRowClick($event)"
      />
    </div>
  `,
})
export class PatientsComponent implements OnInit {
  private readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly doctorId = computed(() => this.auth.currentUser()?.id ?? 'doc-1');

  readonly columns: TableColumn[] = [
    { key: 'name', label: 'Patient', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'city', label: 'City', sortable: true },
    { key: 'appointments', label: 'Appointments', sortable: true },
    { key: 'lastVisit', label: 'Last Visit', sortable: true },
  ];
  readonly filters: TableFilterDef[] = [
    {
      key: 'appointments',
      label: 'Visits',
      placeholder: 'All visit counts',
      field: '_visitsTier',
      options: [
        allFilterOption('All visit counts'),
        { value: 'frequent', label: 'Frequent (3+)' },
        { value: 'returning', label: 'Returning (2)' },
        { value: 'new', label: 'New (1)' },
      ],
    },
  ];

  rows: Record<string, unknown>[] = [];

  ngOnInit(): void {
    const doctorBookings = this.mock.bookings.filter((b) => b.doctorId === this.doctorId());
    const patientIds = [...new Set(doctorBookings.map((b) => b.patientId))];

    this.rows = patientIds.map((pid) => {
      const patient = this.mock.getPatientById(pid)!;
      const appointments = doctorBookings.filter((b) => b.patientId === pid);
      const lastVisit = appointments.sort((a, b) => b.date.localeCompare(a.date))[0]?.date ?? '—';
      const count = appointments.length;
      return {
        name: `${patient.firstName} ${patient.lastName}`,
        email: patient.email,
        city: `${patient.city}, ${patient.country}`,
        appointments: count,
        lastVisit,
        _visitsTier: count >= 3 ? 'frequent' : count === 2 ? 'returning' : 'new',
        _rawId: pid,
      };
    });
  }

  onRowClick(row: Record<string, unknown>): void {
    this.router.navigate(['/doctor/patients', row['_rawId']]);
  }
}
