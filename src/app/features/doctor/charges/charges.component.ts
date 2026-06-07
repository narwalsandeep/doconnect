import { Component, computed, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { SelectComponent, SelectOption } from '../../../shared/components/select/select.component';

@Component({
  selector: 'app-charges',
  standalone: true,
  imports: [FormsModule, PageHeaderComponent, SelectComponent],
  template: `
    <div class="ui-portal-page max-w-2xl">
      <app-page-header>
        @if (pendingApproval) {
          <span class="ui-badge-warning">Pending Admin Approval</span>
        }
      </app-page-header>

      @if (pendingApproval) {
        <div class="mb-6 rounded-card border border-warning/30 bg-warning/5 px-4 py-3 text-sm text-content-secondary">
          Your fee change request is under review. Current published fees remain active until approved.
        </div>
      }

      <form class="ui-card ui-card-body space-y-6" (ngSubmit)="submit()">
        <app-select
          label="Currency"
          [(ngModel)]="form.currency"
          name="currency"
          [options]="currencyOptions"
        />

        <div class="grid gap-6 sm:grid-cols-2">
          <div class="rounded-card border border-border p-4">
            <label class="ui-label">First Visit Fee</label>
            <div class="relative mt-1">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-content-muted">{{ currencySymbol }}</span>
              <input type="number" class="ui-input pl-8" [(ngModel)]="form.firstVisitFee" name="firstVisitFee" min="0" />
            </div>
            <p class="mt-2 text-xs text-content-muted">Initial consultation (30 min)</p>
            @if (published.firstVisitFee !== form.firstVisitFee) {
              <p class="mt-1 text-xs text-content-muted">Current: {{ currencySymbol }}{{ published.firstVisitFee }}</p>
            }
          </div>

          <div class="rounded-card border border-border p-4">
            <label class="ui-label">Follow-up Fee</label>
            <div class="relative mt-1">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-content-muted">{{ currencySymbol }}</span>
              <input type="number" class="ui-input pl-8" [(ngModel)]="form.followUpFee" name="followUpFee" min="0" />
            </div>
            <p class="mt-2 text-xs text-content-muted">Subsequent consultations (30 min)</p>
            @if (published.followUpFee !== form.followUpFee) {
              <p class="mt-1 text-xs text-content-muted">Current: {{ currencySymbol }}{{ published.followUpFee }}</p>
            }
          </div>
        </div>

        <div class="rounded-card bg-surface-secondary p-4 text-sm text-content-secondary">
          <p class="font-medium text-content">Platform commission</p>
          <p class="mt-1">Doconnect retains 15% of each consultation fee. Payouts are processed monthly.</p>
        </div>

        <div class="flex justify-end gap-2">
          <button type="button" class="ui-btn-secondary" (click)="reset()">Reset</button>
          <button type="submit" class="ui-btn-primary">Submit for Approval</button>
        </div>
      </form>
    </div>
  `,
})
export class ChargesComponent implements OnInit {
  readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly doctorId = computed(() => this.auth.currentUser()?.id ?? 'doc-1');

  pendingApproval = true;
  form = { currency: 'GBP', firstVisitFee: 0, followUpFee: 0 };
  published = { currency: 'GBP', firstVisitFee: 0, followUpFee: 0 };

  readonly currencyOptions: SelectOption[] = [
    { value: 'GBP', label: 'GBP (£)' },
    { value: 'USD', label: 'USD ($)' },
    { value: 'EUR', label: 'EUR (€)' },
    { value: 'INR', label: 'INR (₹)' },
  ];

  get currencySymbol(): string {
    const symbols: Record<string, string> = { GBP: '£', USD: '$', EUR: '€', INR: '₹' };
    return symbols[this.form.currency] ?? '';
  }

  ngOnInit(): void {
    this.reset();
  }

  submit(): void {
    this.pendingApproval = true;
    this.toast.success('Fee changes submitted for admin approval.');
  }

  reset(): void {
    const doctor = this.mock.getDoctorById(this.doctorId());
    if (doctor) {
      this.form = {
        currency: doctor.currency,
        firstVisitFee: 275,
        followUpFee: 165,
      };
      this.published = {
        currency: doctor.currency,
        firstVisitFee: doctor.firstVisitFee,
        followUpFee: doctor.followUpFee,
      };
    }
  }
}
