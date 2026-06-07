import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { Doctor } from '../../../core/models';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';
import { TableFilterDef } from '../../../shared/components/table-toolbar/table-toolbar.component';
import { TableSectionComponent } from '../../../shared/components/table-section/table-section.component';
import { allFilterOption, applyTableFilters, createFilterValues } from '../../../shared/components/table-toolbar/table-filter.util';

@Component({
  selector: 'app-doctors',
  standalone: true,
  imports: [RouterLink, PageHeaderComponent, StarRatingComponent, TableSectionComponent],
  template: `
    <div class="ui-portal-page">
      <app-page-header
        [breadcrumbs]="[{ label: 'Admin', route: '/admin/dashboard' }, { label: 'Doctors' }]"
      >
        <span class="text-sm text-content-muted">{{ doctors.length }} total</span>
      </app-page-header>

      <app-table-section
        searchPlaceholder="Search doctors..."
        [filters]="filters"
        [(search)]="searchTerm"
        [filterValues]="filterValues"
        (filterValuesChange)="filterValues = $event"
      >
        <table class="ui-table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Speciality</th>
                <th>Location</th>
                <th>Rating</th>
                <th>Fees</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (doctor of filteredDoctors; track doctor.id) {
                <tr>
                  <td>
                    <a [routerLink]="['/admin/doctors', doctor.id]" class="flex items-center gap-3 hover:text-brand-600">
                      <img [src]="doctor.avatar" class="h-9 w-9 rounded-full" alt="" />
                      <div>
                        <p class="font-medium">Dr. {{ doctor.firstName }} {{ doctor.lastName }}</p>
                        <p class="text-xs text-content-muted">{{ doctor.email }}</p>
                      </div>
                    </a>
                  </td>
                  <td>{{ doctor.speciality }}</td>
                  <td>{{ doctor.city }}, {{ doctor.country }}</td>
                  <td>
                    @if (doctor.reviewCount) {
                      <app-star-rating [rating]="doctor.rating" [count]="doctor.reviewCount" />
                    } @else {
                      <span class="text-sm text-content-muted">No reviews</span>
                    }
                  </td>
                  <td class="text-sm">
                    {{ doctor.currency }} {{ doctor.firstVisitFee }} / {{ doctor.followUpFee }}
                  </td>
                  <td>
                    @if (doctor.isActive) {
                      <span class="ui-badge-success">Active</span>
                    } @else {
                      <span class="ui-badge-neutral">Inactive</span>
                    }
                    @if (!doctor.isVerified) {
                      <span class="ui-badge-warning ml-1">Unverified</span>
                    }
                  </td>
                  <td class="text-right">
                    <div class="flex justify-end gap-2">
                      <a [routerLink]="['/admin/doctors', doctor.id]" class="ui-btn-ghost px-2 py-1 text-xs">View</a>
                      @if (doctor.isActive) {
                        <button type="button" class="ui-btn-secondary px-2 py-1 text-xs" (click)="toggleActive(doctor)">
                          Deactivate
                        </button>
                      } @else {
                        <button type="button" class="ui-btn-primary px-2 py-1 text-xs" (click)="toggleActive(doctor)">
                          Activate
                        </button>
                      }
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="py-12 text-center text-content-muted">No doctors found.</td>
                </tr>
              }
            </tbody>
          </table>
      </app-table-section>
    </div>
  `,
})
export class DoctorsComponent {
  private readonly mock = inject(MockDataService);
  private readonly toast = inject(ToastService);

  doctors: Doctor[] = this.mock.doctors.map((d) => ({ ...d }));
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
      key: 'verification',
      label: 'Verification',
      placeholder: 'All verification',
      field: '_verification',
      options: [
        allFilterOption('All verification'),
        { value: 'verified', label: 'Verified' },
        { value: 'unverified', label: 'Unverified' },
      ],
    },
  ];

  filterValues = createFilterValues(this.filters);

  get filteredDoctors(): Doctor[] {
    const rows = this.doctors.map((d) => ({
      id: d.id,
      _status: d.isActive ? 'active' : 'inactive',
      _verification: d.isVerified ? 'verified' : 'unverified',
      name: `${d.firstName} ${d.lastName} ${d.email} ${d.speciality} ${d.city}`,
    }));
    const matched = applyTableFilters(rows, this.searchTerm, this.filterValues, this.filters);
    const ids = new Set(matched.map((r) => r['id']));
    return this.doctors.filter((d) => ids.has(d.id));
  }

  toggleActive(doctor: Doctor): void {
    doctor.isActive = !doctor.isActive;
    const action = doctor.isActive ? 'activated' : 'deactivated';
    this.toast.success(`Dr. ${doctor.firstName} ${doctor.lastName} ${action}`);
  }
}
