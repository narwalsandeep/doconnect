import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MockDataService } from '../../../core/services/mock-data.service';
import { Patient } from '../../../core/models';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { TableFilterDef } from '../../../shared/components/table-toolbar/table-toolbar.component';
import { TableSectionComponent } from '../../../shared/components/table-section/table-section.component';
import { allFilterOption, applyTableFilters, createFilterValues } from '../../../shared/components/table-toolbar/table-filter.util';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [RouterLink, PageHeaderComponent, TableSectionComponent],
  template: `
    <div class="ui-portal-page">
      <app-page-header
        [breadcrumbs]="[{ label: 'Admin', route: '/admin/dashboard' }, { label: 'Patients' }]"
      >
        <span class="text-sm text-content-muted">{{ patients.length }} total</span>
      </app-page-header>

      <app-table-section
        searchPlaceholder="Search patients..."
        [filters]="filters"
        [(search)]="searchTerm"
        [filterValues]="filterValues"
        (filterValuesChange)="filterValues = $event"
      >
        <table class="ui-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Gender</th>
                <th>Location</th>
                <th>Date of Birth</th>
                <th>Registered</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (patient of filteredPatients; track patient.id) {
                <tr>
                  <td>
                    <a [routerLink]="['/admin/patients', patient.id]" class="flex items-center gap-3 hover:text-brand-600">
                      <img [src]="patient.avatar" class="h-9 w-9 rounded-full" alt="" />
                      <div>
                        <p class="font-medium">{{ patient.firstName }} {{ patient.lastName }}</p>
                        <p class="text-xs text-content-muted">{{ patient.email }}</p>
                      </div>
                    </a>
                  </td>
                  <td>{{ patient.gender }}</td>
                  <td>{{ patient.city }}, {{ patient.country }}</td>
                  <td>{{ patient.dob }}</td>
                  <td>{{ patient.createdAt }}</td>
                  <td>
                    @if (patient.isActive) {
                      <span class="ui-badge-success">Active</span>
                    } @else {
                      <span class="ui-badge-neutral">Inactive</span>
                    }
                  </td>
                  <td class="text-right">
                    <a [routerLink]="['/admin/patients', patient.id]" class="ui-btn-ghost px-2 py-1 text-xs">View</a>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="py-12 text-center text-content-muted">No patients found.</td>
                </tr>
              }
            </tbody>
          </table>
      </app-table-section>
    </div>
  `,
})
export class PatientsComponent {
  private readonly mock = inject(MockDataService);

  readonly patients: Patient[] = this.mock.patients;
  searchTerm = '';

  readonly filters: TableFilterDef[] = [
    {
      key: 'status',
      label: 'Status',
      placeholder: 'All statuses',
      field: '_status',
      options: [
        allFilterOption('All statuses'),
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
      ],
    },
    {
      key: 'gender',
      label: 'Gender',
      placeholder: 'All genders',
      field: 'gender',
      options: [
        allFilterOption('All genders'),
        { value: 'female', label: 'Female' },
        { value: 'male', label: 'Male' },
        { value: 'other', label: 'Other' },
      ],
    },
  ];

  filterValues = createFilterValues(this.filters);

  get filteredPatients(): Patient[] {
    const rows = this.patients.map((p) => ({
      id: p.id,
      gender: p.gender.toLowerCase(),
      _status: p.isActive ? 'active' : 'inactive',
      name: `${p.firstName} ${p.lastName} ${p.email} ${p.city}`,
    }));
    const matched = applyTableFilters(rows, this.searchTerm, this.filterValues, this.filters);
    const ids = new Set(matched.map((r) => r['id']));
    return this.patients.filter((p) => ids.has(p.id));
  }
}
