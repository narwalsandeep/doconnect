import { Component, inject } from '@angular/core';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { Payout } from '../../../core/models';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { TableFilterDef } from '../../../shared/components/table-toolbar/table-toolbar.component';
import { TableSectionComponent } from '../../../shared/components/table-section/table-section.component';
import { allFilterOption, applyTableFilters, createFilterValues } from '../../../shared/components/table-toolbar/table-filter.util';

@Component({
  selector: 'app-payouts',
  standalone: true,
  imports: [ModalComponent, StatCardComponent, TableSectionComponent],
  template: `
    <div class="ui-portal-page">
      <div class="grid gap-3 sm:grid-cols-3">
        <app-stat-card label="Pending Payouts" [value]="pendingCount" icon="clock" />
        <app-stat-card label="Pending Amount (GBP)" [value]="'£' + pendingTotal.toLocaleString()" icon="wallet" />
        <app-stat-card label="Paid This Month" [value]="paidCount" icon="badge-check" [change]="'£' + paidTotal.toLocaleString()" />
      </div>

      <app-table-section
        searchPlaceholder="Search payouts..."
        [filters]="filters"
        [(search)]="searchTerm"
        [filterValues]="filterValues"
        (filterValuesChange)="filterValues = $event"
      >
        <table class="ui-table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Period</th>
                <th>Bookings</th>
                <th>Amount</th>
                <th>GBP Equivalent</th>
                <th>Due Date</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (payout of filteredPayouts; track payout.id) {
                <tr>
                  <td class="font-medium">{{ payout.doctorName }}</td>
                  <td>{{ payout.period }}</td>
                  <td>{{ payout.bookingCount }}</td>
                  <td>{{ payout.currency }} {{ payout.amount.toLocaleString() }}</td>
                  <td>£{{ payout.gbpAmount.toLocaleString() }}</td>
                  <td>{{ payout.dueDate }}</td>
                  <td>
                    @if (payout.status === 'pending') {
                      <span class="ui-badge-warning">Pending</span>
                    } @else {
                      <span class="ui-badge-success">Paid</span>
                    }
                  </td>
                  <td class="text-right">
                    @if (payout.status === 'pending') {
                      <button type="button" class="ui-btn-primary px-2 py-1 text-xs" (click)="openMarkPaid(payout)">
                        Mark as Paid
                      </button>
                    } @else {
                      <span class="text-xs text-content-muted">Paid {{ payout.paidDate }}</span>
                    }
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="8" class="py-12 text-center text-content-muted">No payouts found.</td>
                </tr>
              }
            </tbody>
          </table>
      </app-table-section>

      <app-modal
        title="Confirm Payout"
        [open]="confirmModalOpen"
        confirmLabel="Mark as Paid"
        (close)="confirmModalOpen = false"
        (confirm)="confirmMarkPaid()"
      >
        @if (selectedPayout) {
          <p class="text-sm text-content-secondary">
            Confirm payment of <strong>{{ selectedPayout.currency }} {{ selectedPayout.amount.toLocaleString() }}</strong>
            (≈ £{{ selectedPayout.gbpAmount.toLocaleString() }}) to
            <strong>{{ selectedPayout.doctorName }}</strong> for {{ selectedPayout.period }}?
          </p>
        }
      </app-modal>
    </div>
  `,
})
export class PayoutsComponent {
  private readonly mock = inject(MockDataService);
  private readonly toast = inject(ToastService);

  payouts: Payout[] = this.mock.payouts.map((p) => ({ ...p }));
  searchTerm = '';
  confirmModalOpen = false;
  selectedPayout: Payout | null = null;

  readonly filters: TableFilterDef[] = [
    {
      key: 'status',
      label: 'Status',
      placeholder: 'All statuses',
      field: 'status',
      options: [
        allFilterOption('All statuses'),
        { value: 'pending', label: 'Pending' },
        { value: 'paid', label: 'Paid' },
      ],
    },
    {
      key: 'currency',
      label: 'Currency',
      placeholder: 'All currencies',
      field: 'currency',
      options: [
        allFilterOption('All currencies'),
        { value: 'gbp', label: 'GBP' },
        { value: 'usd', label: 'USD' },
        { value: 'inr', label: 'INR' },
      ],
    },
  ];

  filterValues = createFilterValues(this.filters);

  get filteredPayouts(): Payout[] {
    const rows = this.payouts.map((p) => ({
      id: p.id,
      status: p.status,
      currency: p.currency.toLowerCase(),
      name: `${p.doctorName} ${p.period}`,
    }));
    const matched = applyTableFilters(rows, this.searchTerm, this.filterValues, this.filters);
    const ids = new Set(matched.map((r) => r['id']));
    return this.payouts.filter((p) => ids.has(p.id));
  }

  get pendingCount(): number {
    return this.payouts.filter((p) => p.status === 'pending').length;
  }

  get pendingTotal(): number {
    return this.payouts.filter((p) => p.status === 'pending').reduce((s, p) => s + p.gbpAmount, 0);
  }

  get paidCount(): number {
    return this.payouts.filter((p) => p.status === 'paid').length;
  }

  get paidTotal(): number {
    return this.payouts.filter((p) => p.status === 'paid').reduce((s, p) => s + p.gbpAmount, 0);
  }

  openMarkPaid(payout: Payout): void {
    this.selectedPayout = payout;
    this.confirmModalOpen = true;
  }

  confirmMarkPaid(): void {
    if (!this.selectedPayout) return;
    this.selectedPayout.status = 'paid';
    this.selectedPayout.paidDate = new Date().toISOString().split('T')[0];
    this.toast.success(`Payout to ${this.selectedPayout.doctorName} marked as paid`);
    this.confirmModalOpen = false;
    this.selectedPayout = null;
  }
}
