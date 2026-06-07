import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../../core/services/toast.service';
import { SelectComponent, SelectOption } from '../../../shared/components/select/select.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-bank-details',
  standalone: true,
  imports: [FormsModule, SelectComponent, IconComponent],
  template: `
    <div class="ui-portal-page max-w-2xl">
      <div class="mb-6 flex gap-3 rounded-card border border-info/30 bg-info/5 px-4 py-3 text-sm text-content-secondary">
        <app-icon name="landmark" [size]="18" className="mt-0.5 shrink-0 text-content-muted" />
        <p>Your bank details are encrypted and only used for payout processing. Last payout: £3,240.00 on 28 May 2026.</p>
      </div>

      <form class="ui-card ui-card-body space-y-5" (ngSubmit)="save()">
        <div>
          <label class="ui-label">Account Holder Name</label>
          <input class="ui-input" [(ngModel)]="form.accountHolder" name="accountHolder" />
        </div>

        <div>
          <label class="ui-label">Bank Name</label>
          <input class="ui-input" [(ngModel)]="form.bankName" name="bankName" />
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="ui-label">Sort Code</label>
            <input class="ui-input" [(ngModel)]="form.sortCode" name="sortCode" placeholder="00-00-00" />
          </div>
          <div>
            <label class="ui-label">Account Number</label>
            <input class="ui-input" [(ngModel)]="form.accountNumber" name="accountNumber" />
          </div>
        </div>

        <div>
          <label class="ui-label">IBAN (International)</label>
          <input class="ui-input" [(ngModel)]="form.iban" name="iban" placeholder="GB00 XXXX XXXX XXXX XXXX XX" />
        </div>

        <div>
          <label class="ui-label">SWIFT / BIC Code</label>
          <input class="ui-input" [(ngModel)]="form.swift" name="swift" />
        </div>

        <app-select
          label="Payout Currency"
          [(ngModel)]="form.currency"
          name="currency"
          [options]="currencyOptions"
        />

        <div class="flex justify-end gap-2 pt-2">
          <button type="button" class="ui-btn-secondary" (click)="reset()">Reset</button>
          <button type="submit" class="ui-btn-primary">Save Bank Details</button>
        </div>
      </form>
    </div>
  `,
})
export class BankDetailsComponent {
  private readonly toast = inject(ToastService);

  readonly currencyOptions: SelectOption[] = [
    { value: 'GBP', label: 'GBP — British Pound' },
    { value: 'EUR', label: 'EUR — Euro' },
    { value: 'USD', label: 'USD — US Dollar' },
    { value: 'INR', label: 'INR — Indian Rupee' },
  ];

  form = {
    accountHolder: 'Dr Sarah Mitchell',
    bankName: 'Barclays Bank PLC',
    sortCode: '20-00-00',
    accountNumber: '****5678',
    iban: 'GB29 BARC 2000 0056 7890 12',
    swift: 'BARCGB22',
    currency: 'GBP',
  };

  save(): void {
    this.toast.success('Bank details saved. Changes will apply to the next payout cycle.');
  }

  reset(): void {
    this.form = {
      accountHolder: 'Dr Sarah Mitchell',
      bankName: 'Barclays Bank PLC',
      sortCode: '20-00-00',
      accountNumber: '****5678',
      iban: 'GB29 BARC 2000 0056 7890 12',
      swift: 'BARCGB22',
      currency: 'GBP',
    };
  }
}
