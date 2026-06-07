import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { Payment } from '../../../core/models';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-patient-payments',
  standalone: true,
  imports: [StatCardComponent, IconComponent, RouterLink],
  template: `
    <div class="ui-portal-page">
      <div class="grid gap-4 sm:grid-cols-3">
        <app-stat-card
          label="Total Paid"
          [value]="'£' + summary().totalPaid.toFixed(2)"
          icon="circle-dollar-sign"
          iconTone="brand"
          [change]="summary().totalPaid > 0 ? 'Across ' + paidCount() + ' payments' : ''"
        />
        <app-stat-card
          label="Refunded"
          [value]="'£' + summary().refunded.toFixed(2)"
          icon="rotate-ccw"
          iconTone="danger"
          [change]="summary().refunded > 0 ? 'Including partial refunds' : 'No refunds'"
          [changePositive]="false"
        />
        <app-stat-card
          label="Transactions"
          [value]="payments().length"
          icon="wallet"
          iconTone="info"
          change="All time"
        />
      </div>

      <div class="mt-8">
        <div class="mb-4 flex items-center justify-between">
          <div>
            <h2 class="ui-section-title">Recent Transactions</h2>
            <p class="ui-section-subtitle">{{ payments().length }} record(s) found</p>
          </div>
        </div>

        @if (payments().length) {
          <div class="space-y-3">
            @for (payment of payments(); track payment.id) {
              <div class="ui-card overflow-hidden transition-shadow hover:shadow-elevated">
                <div class="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div class="flex items-start gap-4">
                    <div class="ui-payment-icon" [class]="statusIconClass(payment.status)">
                      <app-icon [name]="statusIcon(payment.status)" [size]="18" className="ui-icon-inherit" />
                    </div>
                    <div class="min-w-0">
                      <div class="flex flex-wrap items-center gap-2">
                        <p class="text-sm font-medium text-content">{{ payment.description }}</p>
                        <span [class]="statusClass(payment.status)">{{ formatStatus(payment.status) }}</span>
                      </div>
                      <p class="mt-1 text-xs text-content-muted">
                        {{ formatDate(payment.date) }} · Booking {{ payment.bookingId.toUpperCase() }}
                      </p>
                      <p class="mt-1 flex items-center gap-1.5 text-xs text-content-muted">
                        <app-icon name="credit-card" [size]="12" className="text-brand-600" />
                        {{ payment.method }}
                      </p>
                    </div>
                  </div>

                  <div class="flex items-center gap-4 sm:text-right">
                    <div>
                      <p class="text-lg font-semibold tracking-tight text-content">
                        {{ payment.currency }} {{ payment.amount.toFixed(2) }}
                      </p>
                      <p class="text-xs text-content-muted">≈ £{{ payment.gbpAmount.toFixed(2) }} GBP</p>
                    </div>
                    <div class="flex gap-2">
                      <button type="button" class="ui-btn-secondary text-xs" (click)="downloadReceipt(payment)">
                        <app-icon name="file-text" [size]="14" className="text-brand-600" /> Receipt
                      </button>
                      <a [routerLink]="['/patient/appointments', payment.bookingId]" class="ui-btn-ghost text-xs">
                        <app-icon name="arrow-right" [size]="14" className="text-brand-600" /> View
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            }
          </div>
        } @else {
          <div class="ui-card flex flex-col items-center justify-center py-16 text-center">
            <div class="ui-stat-icon h-12 w-12">
              <app-icon name="credit-card" [size]="22" className="ui-icon-accent" />
            </div>
            <p class="mt-4 text-sm font-medium text-content">No payments yet</p>
            <p class="mt-1 text-xs text-content-muted">Your transaction history will appear here after booking a consultation.</p>
            <a routerLink="/patient/search" class="ui-btn-primary mt-6">Book a Consultation</a>
          </div>
        }
      </div>
    </div>
  `,
})
export class PaymentsComponent {
  private readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly payments = computed(() => {
    const userId = this.auth.currentUser()?.id ?? 'pat-1';
    return this.mock.payments
      .filter((p) => p.patientId === userId)
      .sort((a, b) => b.date.localeCompare(a.date));
  });

  readonly summary = computed(() => {
    let totalPaid = 0;
    let refunded = 0;
    for (const p of this.payments()) {
      if (p.status === 'paid') totalPaid += p.gbpAmount;
      if (p.status === 'refunded') refunded += p.gbpAmount;
      if (p.status === 'partial_refund') refunded += p.gbpAmount;
    }
    return { totalPaid, refunded };
  });

  paidCount = computed(() => this.payments().filter((p) => p.status === 'paid').length);

  formatDate(date: string): string {
    return new Date(date + 'T00:00:00').toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  formatStatus(status: Payment['status']): string {
    const labels: Record<Payment['status'], string> = {
      paid: 'Paid',
      refunded: 'Refunded',
      partial_refund: 'Partial Refund',
    };
    return labels[status];
  }

  statusClass(status: Payment['status']): string {
    const classes: Record<Payment['status'], string> = {
      paid: 'ui-badge ui-badge-success',
      refunded: 'ui-badge ui-badge-danger',
      partial_refund: 'ui-badge ui-badge-warning',
    };
    return classes[status];
  }

  statusIconClass(status: Payment['status']): string {
    const classes: Record<Payment['status'], string> = {
      paid: 'ui-payment-icon-paid',
      refunded: 'ui-payment-icon-refunded',
      partial_refund: 'ui-payment-icon-partial',
    };
    return classes[status];
  }

  statusIcon(status: Payment['status']): string {
    if (status === 'paid') return 'check';
    if (status === 'refunded') return 'rotate-ccw';
    return 'arrow-right';
  }

  downloadReceipt(payment: Payment): void {
    this.toast.success(`Receipt downloaded for ${payment.id.toUpperCase()}`);
  }
}
