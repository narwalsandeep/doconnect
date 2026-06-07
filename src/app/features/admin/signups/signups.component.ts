import { Component, inject } from '@angular/core';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { User } from '../../../core/models';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { TableFilterDef } from '../../../shared/components/table-toolbar/table-toolbar.component';
import { TableSectionComponent } from '../../../shared/components/table-section/table-section.component';
import { allFilterOption, applyTableFilters, createFilterValues } from '../../../shared/components/table-toolbar/table-filter.util';

@Component({
  selector: 'app-signups',
  standalone: true,
  imports: [ModalComponent, TableSectionComponent],
  template: `
    <div class="ui-portal-page">
      <app-table-section
        searchPlaceholder="Search signups..."
        [filters]="filters"
        [(search)]="searchTerm"
        [filterValues]="filterValues"
        (filterValuesChange)="filterValues = $event"
      >
        <table class="ui-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Location</th>
                <th>Registered</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (signup of filteredSignups; track signup.id) {
                <tr>
                  <td>
                    <div class="flex items-center gap-3">
                      <img [src]="signup.avatar" class="h-9 w-9 rounded-full" alt="" />
                      <div>
                        <p class="font-medium">{{ signup.firstName }} {{ signup.lastName }}</p>
                        <p class="text-xs text-content-muted">{{ signup.email }}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span class="ui-badge-neutral capitalize">{{ signup.role }}</span>
                  </td>
                  <td>{{ signup.city }}, {{ signup.country }}</td>
                  <td>{{ signup.createdAt }}</td>
                  <td>
                    @if (signup.isVerified) {
                      <span class="ui-badge-success">Verified</span>
                    } @else {
                      <span class="ui-badge-warning">Unverified</span>
                    }
                  </td>
                  <td class="text-right">
                    <div class="flex justify-end gap-2">
                      <button type="button" class="ui-btn-ghost px-2 py-1 text-xs" (click)="resendVerification(signup)">
                        Resend
                      </button>
                      <button type="button" class="ui-btn-danger px-2 py-1 text-xs" (click)="openReject(signup)">
                        Reject
                      </button>
                      <button type="button" class="ui-btn-primary px-2 py-1 text-xs" (click)="approve(signup)">
                        Approve
                      </button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="py-12 text-center text-content-muted">No pending signups.</td>
                </tr>
              }
            </tbody>
          </table>
      </app-table-section>

      <app-modal
        title="Reject Signup"
        [open]="rejectModalOpen"
        confirmLabel="Reject Signup"
        (close)="rejectModalOpen = false"
        (confirm)="confirmReject()"
      >
        <p class="text-sm text-content-secondary">
          Are you sure you want to reject
          <strong>{{ selectedSignup?.firstName }} {{ selectedSignup?.lastName }}</strong>?
          They will be notified by email and their account will not be activated.
        </p>
      </app-modal>
    </div>
  `,
})
export class SignupsComponent {
  private readonly mock = inject(MockDataService);
  private readonly toast = inject(ToastService);

  signups: User[] = [...this.mock.pendingSignups];
  searchTerm = '';
  rejectModalOpen = false;
  selectedSignup: User | null = null;

  readonly filters: TableFilterDef[] = [
    {
      key: 'role',
      label: 'Role',
      placeholder: 'All roles',
      field: 'role',
      options: [
        allFilterOption('All roles'),
        { value: 'patient', label: 'Patient' },
        { value: 'doctor', label: 'Doctor' },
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

  get filteredSignups(): User[] {
    const rows = this.signups.map((s) => ({
      id: s.id,
      role: s.role,
      _verification: s.isVerified ? 'verified' : 'unverified',
      name: `${s.firstName} ${s.lastName} ${s.email} ${s.city}`,
    }));
    const matched = applyTableFilters(rows, this.searchTerm, this.filterValues, this.filters);
    const ids = new Set(matched.map((r) => r['id']));
    return this.signups.filter((s) => ids.has(s.id));
  }

  approve(signup: User): void {
    this.signups = this.signups.filter((s) => s.id !== signup.id);
    this.toast.success(`${signup.firstName} ${signup.lastName} approved and account activated`);
  }

  openReject(signup: User): void {
    this.selectedSignup = signup;
    this.rejectModalOpen = true;
  }

  confirmReject(): void {
    if (!this.selectedSignup) return;
    const name = `${this.selectedSignup.firstName} ${this.selectedSignup.lastName}`;
    this.signups = this.signups.filter((s) => s.id !== this.selectedSignup!.id);
    this.rejectModalOpen = false;
    this.toast.error(`Signup rejected for ${name}`);
    this.selectedSignup = null;
  }

  resendVerification(signup: User): void {
    this.toast.show(`Verification email resent to ${signup.email}`, 'info');
  }
}
