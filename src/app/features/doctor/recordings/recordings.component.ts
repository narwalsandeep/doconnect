import { Component, computed, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { TableFilterDef } from '../../../shared/components/table-toolbar/table-toolbar.component';
import { TableSectionComponent } from '../../../shared/components/table-section/table-section.component';
import { allFilterOption, applyTableFilters, createFilterValues } from '../../../shared/components/table-toolbar/table-filter.util';

interface TableColumn {
  key: string;
  label: string;
}

@Component({
  selector: 'app-recordings',
  standalone: true,
  imports: [RouterLink, PageHeaderComponent, IconComponent, TableSectionComponent],
  template: `
    <div class="ui-portal-page">
      <app-page-header>
        <span class="ui-badge-info">{{ rows.length }} recordings</span>
      </app-page-header>

      <div class="mb-6 rounded-card border border-border bg-surface-secondary px-4 py-3 text-sm text-content-secondary">
        Recordings are stored securely and accessible only to you and the patient. Download before expiry date.
      </div>

      <app-table-section
        searchPlaceholder="Search recordings..."
        [filters]="filters"
        [(search)]="searchTerm"
        [filterValues]="filterValues"
        (filterValuesChange)="filterValues = $event"
      >
        <table class="ui-table">
            <thead>
              <tr>
                @for (col of columns; track col.key) {
                  <th>{{ col.label }}</th>
                }
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (row of filteredRows; track row['id']) {
                <tr>
                  <td>{{ row['id'] }}</td>
                  <td>{{ row['patient'] }}</td>
                  <td>{{ row['date'] }}</td>
                  <td>{{ row['duration'] }}</td>
                  <td>{{ row['expiresAt'] }}</td>
                  <td>
                    <div class="flex items-center gap-2">
                      <button type="button" class="ui-btn-primary px-3 py-1.5 text-xs" (click)="play(row)">
                        <app-icon name="play" [size]="14" /> Play
                      </button>
                      <a [routerLink]="['/doctor/bookings', row['_bookingId']]" class="ui-btn-ghost px-2 py-1.5 text-xs">
                        View Booking
                      </a>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td [attr.colspan]="columns.length + 1" class="py-8 text-center text-content-muted">
                    No recordings found.
                  </td>
                </tr>
              }
            </tbody>
          </table>
      </app-table-section>
    </div>
  `,
})
export class RecordingsComponent implements OnInit {
  private readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly doctorId = computed(() => this.auth.currentUser()?.id ?? 'doc-1');

  readonly columns: TableColumn[] = [
    { key: 'id', label: 'Recording ID' },
    { key: 'patient', label: 'Patient' },
    { key: 'date', label: 'Date' },
    { key: 'duration', label: 'Duration' },
    { key: 'expiresAt', label: 'Expires' },
  ];

  rows: Record<string, unknown>[] = [];
  searchTerm = '';

  readonly filters: TableFilterDef[] = [
    {
      key: 'duration',
      label: 'Duration',
      placeholder: 'All durations',
      field: '_durationTier',
      options: [
        allFilterOption('All durations'),
        { value: 'long', label: 'Long (45m+)' },
        { value: 'standard', label: 'Standard (30–44m)' },
        { value: 'short', label: 'Short (under 30m)' },
      ],
    },
  ];

  filterValues = createFilterValues(this.filters);

  get filteredRows(): Record<string, unknown>[] {
    return applyTableFilters(this.rows, this.searchTerm, this.filterValues, this.filters);
  }

  ngOnInit(): void {
    const doctorBookings = new Set(
      this.mock.bookings.filter((b) => b.doctorId === this.doctorId()).map((b) => b.id)
    );
    this.rows = this.mock.recordings
      .filter((r) => doctorBookings.has(r.bookingId))
      .map((r) => {
        const minutes = parseInt(r.duration, 10) || 0;
        return {
          id: r.id.toUpperCase(),
          patient: r.patientName,
          date: r.date,
          duration: r.duration,
          expiresAt: r.expiresAt,
          _durationTier: minutes >= 45 ? 'long' : minutes >= 30 ? 'standard' : 'short',
          _bookingId: r.bookingId,
        };
      });
  }

  play(row: Record<string, unknown>): void {
    this.toast.show(`Playing recording ${row['id']} (${row['duration']})`, 'info');
  }
}
