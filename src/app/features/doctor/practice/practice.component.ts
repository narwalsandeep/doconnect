import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { TabsComponent } from '../../../shared/components/tabs/tabs.component';
import { SelectComponent, SelectOption } from '../../../shared/components/select/select.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';

interface ExperienceDocument {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
  status: 'verified' | 'pending' | 'rejected';
}

@Component({
  selector: 'app-doctor-practice',
  standalone: true,
  imports: [FormsModule, PageHeaderComponent, TabsComponent, SelectComponent, IconComponent],
  template: `
    <div class="ui-portal-page">
      <app-page-header>
        @if (pendingApproval) {
          <span class="ui-badge-warning">Fee change pending approval</span>
        }
      </app-page-header>

      <app-tabs [tabs]="practiceTabs" [active]="activeTab()" (tabChange)="activeTab.set($event)" />

      @if (activeTab() === 'qualifications') {
        <form class="mt-6 ui-card ui-card-body space-y-5" (ngSubmit)="saveExperience()">
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="ui-label">Years of Experience</label>
              <input class="ui-input" [(ngModel)]="expForm.experience" name="experience" />
            </div>
            <div>
              <label class="ui-label">Primary Qualification</label>
              <input class="ui-input" [(ngModel)]="expForm.qualification" name="qualification" />
            </div>
          </div>
          <div>
            <label class="ui-label">Medical School / University</label>
            <input class="ui-input" [(ngModel)]="expForm.medicalSchool" name="medicalSchool" />
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="ui-label">Year of Graduation</label>
              <input type="number" class="ui-input" [(ngModel)]="expForm.graduationYear" name="graduationYear" />
            </div>
            <div>
              <label class="ui-label">Fellowship / Sub-speciality</label>
              <input class="ui-input" [(ngModel)]="expForm.fellowship" name="fellowship" />
            </div>
          </div>
          <div>
            <label class="ui-label">Current Hospital / Institution</label>
            <input class="ui-input" [(ngModel)]="expForm.institution" name="institution" />
          </div>
          <div>
            <label class="ui-label">Professional Memberships</label>
            <textarea class="ui-input min-h-[80px]" [(ngModel)]="expForm.memberships" name="memberships"></textarea>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="ui-btn-primary">Save Qualifications</button>
          </div>
        </form>

        <div class="ui-card mt-6">
          <div class="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 class="ui-section-title">Credential Documents</h2>
            <label class="ui-btn-secondary cursor-pointer text-sm">
              Upload
              <input type="file" class="hidden" accept=".pdf,.jpg,.png" (change)="onUpload($event)" />
            </label>
          </div>
          <div class="divide-y divide-border">
            @for (doc of documents; track doc.id) {
              <div class="flex items-center justify-between px-5 py-4">
                <div class="flex items-center gap-3">
                  <app-icon name="file-text" [size]="20" className="text-content-muted" />
                  <div>
                    <p class="font-medium text-content">{{ doc.name }}</p>
                    <p class="text-xs text-content-muted">{{ doc.type }} · {{ doc.uploadedAt }}</p>
                  </div>
                </div>
                <span class="ui-badge" [class.ui-badge-success]="doc.status === 'verified'" [class.ui-badge-warning]="doc.status === 'pending'" [class.ui-badge-danger]="doc.status === 'rejected'">
                  {{ doc.status }}
                </span>
              </div>
            }
          </div>
        </div>
      }

      @if (activeTab() === 'fees') {
        @if (pendingApproval) {
          <div class="mt-6 rounded-card border border-warning/30 bg-warning/5 px-4 py-3 text-sm text-content-secondary">
            Your fee change request is under review. Published fees remain active until approved.
          </div>
        }
        <form class="mt-6 ui-card ui-card-body space-y-6" (ngSubmit)="submitFees()">
          <app-select label="Currency" [(ngModel)]="feeForm.currency" name="currency" [options]="feeCurrencyOptions" />
          <div class="grid gap-6 sm:grid-cols-2">
            <div class="rounded-card border border-border p-4">
              <label class="ui-label">First Visit Fee</label>
              <div class="relative mt-1">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-content-muted">{{ currencySymbol }}</span>
                <input type="number" class="ui-input pl-8" [(ngModel)]="feeForm.firstVisitFee" name="firstVisitFee" min="0" />
              </div>
              <p class="mt-2 text-xs text-content-muted">Initial consultation (30 min)</p>
            </div>
            <div class="rounded-card border border-border p-4">
              <label class="ui-label">Follow-up Fee</label>
              <div class="relative mt-1">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-content-muted">{{ currencySymbol }}</span>
                <input type="number" class="ui-input pl-8" [(ngModel)]="feeForm.followUpFee" name="followUpFee" min="0" />
              </div>
              <p class="mt-2 text-xs text-content-muted">Subsequent consultations (30 min)</p>
            </div>
          </div>
          <div class="rounded-card bg-surface-secondary p-4 text-sm text-content-secondary">
            <p class="font-medium text-content">Platform commission</p>
            <p class="mt-1">Doconnect retains 15% of each consultation fee. Payouts are processed monthly.</p>
          </div>
          <div class="flex justify-end gap-2">
            <button type="button" class="ui-btn-secondary" (click)="resetFees()">Reset</button>
            <button type="submit" class="ui-btn-primary">Submit for Approval</button>
          </div>
        </form>
      }

      @if (activeTab() === 'payout') {
        <div class="mt-6 flex gap-3 rounded-card border border-info/30 bg-info/5 px-4 py-3 text-sm text-content-secondary">
          <app-icon name="landmark" [size]="18" className="mt-0.5 shrink-0 text-content-muted" />
          <p>Bank details are encrypted. Last payout: £3,240.00 on 28 May 2026.</p>
        </div>
        <form class="mt-6 ui-card ui-card-body space-y-5" (ngSubmit)="saveBank()">
          <div>
            <label class="ui-label">Account Holder Name</label>
            <input class="ui-input" [(ngModel)]="bankForm.accountHolder" name="accountHolder" />
          </div>
          <div>
            <label class="ui-label">Bank Name</label>
            <input class="ui-input" [(ngModel)]="bankForm.bankName" name="bankName" />
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="ui-label">Sort Code</label>
              <input class="ui-input" [(ngModel)]="bankForm.sortCode" name="sortCode" />
            </div>
            <div>
              <label class="ui-label">Account Number</label>
              <input class="ui-input" [(ngModel)]="bankForm.accountNumber" name="accountNumber" />
            </div>
          </div>
          <div>
            <label class="ui-label">IBAN</label>
            <input class="ui-input" [(ngModel)]="bankForm.iban" name="iban" />
          </div>
          <div>
            <label class="ui-label">SWIFT / BIC</label>
            <input class="ui-input" [(ngModel)]="bankForm.swift" name="swift" />
          </div>
          <app-select label="Payout Currency" [(ngModel)]="bankForm.currency" name="bankCurrency" [options]="bankCurrencyOptions" />
          <div class="flex justify-end gap-2">
            <button type="button" class="ui-btn-secondary" (click)="resetBank()">Reset</button>
            <button type="submit" class="ui-btn-primary">Save Bank Details</button>
          </div>
        </form>
      }
    </div>
  `,
})
export class PracticeComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly doctorId = computed(() => this.auth.currentUser()?.id ?? 'doc-1');
  readonly activeTab = signal('qualifications');
  pendingApproval = true;

  readonly practiceTabs = [
    { id: 'qualifications', label: 'Qualifications', icon: 'file-text' },
    { id: 'fees', label: 'Consultation Fees', icon: 'circle-dollar-sign' },
    { id: 'payout', label: 'Bank & Payout', icon: 'landmark' },
  ];

  expForm = {
    experience: '',
    qualification: '',
    medicalSchool: '',
    graduationYear: 2006,
    fellowship: '',
    institution: '',
    memberships: '',
  };

  feeForm = { currency: 'GBP', firstVisitFee: 0, followUpFee: 0 };
  published = { currency: 'GBP', firstVisitFee: 0, followUpFee: 0 };

  bankForm = {
    accountHolder: 'Dr Sarah Mitchell',
    bankName: 'Barclays Bank PLC',
    sortCode: '20-00-00',
    accountNumber: '****5678',
    iban: 'GB29 BARC 2000 0056 7890 12',
    swift: 'BARCGB22',
    currency: 'GBP',
  };

  documents: ExperienceDocument[] = [];

  readonly feeCurrencyOptions: SelectOption[] = [
    { value: 'GBP', label: 'GBP (£)' },
    { value: 'USD', label: 'USD ($)' },
    { value: 'EUR', label: 'EUR (€)' },
    { value: 'INR', label: 'INR (₹)' },
  ];

  readonly bankCurrencyOptions: SelectOption[] = [
    { value: 'GBP', label: 'GBP — British Pound' },
    { value: 'EUR', label: 'EUR — Euro' },
    { value: 'USD', label: 'USD — US Dollar' },
    { value: 'INR', label: 'INR — Indian Rupee' },
  ];

  get currencySymbol(): string {
    const symbols: Record<string, string> = { GBP: '£', USD: '$', EUR: '€', INR: '₹' };
    return symbols[this.feeForm.currency] ?? '';
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const tab = params['tab'];
      if (tab && this.practiceTabs.some((t) => t.id === tab)) {
        this.activeTab.set(tab);
      }
    });
    this.loadData();
  }

  private loadData(): void {
    const doctor = this.mock.getDoctorById(this.doctorId());
    if (doctor) {
      this.expForm.experience = doctor.experience ?? '';
      this.feeForm = { currency: doctor.currency, firstVisitFee: 275, followUpFee: 165 };
      this.published = { currency: doctor.currency, firstVisitFee: doctor.firstVisitFee, followUpFee: doctor.followUpFee };
    }
    this.documents = [
      { id: 'exp-1', name: 'Medical Degree Certificate', type: 'PDF', uploadedAt: '2024-06-20', status: 'verified' },
      { id: 'exp-2', name: 'GMC Registration Certificate', type: 'PDF', uploadedAt: '2024-06-20', status: 'verified' },
      { id: 'exp-3', name: 'Specialist Certificate — Oncology', type: 'PDF', uploadedAt: '2024-07-01', status: 'verified' },
      { id: 'exp-4', name: 'Professional Indemnity Insurance', type: 'PDF', uploadedAt: '2026-01-15', status: 'pending' },
    ];
  }

  saveExperience(): void {
    this.toast.success('Qualifications saved successfully.');
  }

  onUpload(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.documents = [{
        id: 'exp-new',
        name: file.name,
        type: file.type.includes('pdf') ? 'PDF' : 'Image',
        uploadedAt: new Date().toISOString().split('T')[0],
        status: 'pending',
      }, ...this.documents];
      this.toast.show('Document uploaded. Pending verification.', 'info');
    }
  }

  submitFees(): void {
    this.pendingApproval = true;
    this.toast.success('Fee changes submitted for admin approval.');
  }

  resetFees(): void {
    this.feeForm = { ...this.published };
  }

  saveBank(): void {
    this.toast.success('Bank details saved.');
  }

  resetBank(): void {
    this.bankForm = {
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
