import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { Patient } from '../../../core/models';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { TabsComponent } from '../../../shared/components/tabs/tabs.component';
import { SelectComponent, SelectOption } from '../../../shared/components/select/select.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-patient-profile',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, PageHeaderComponent, TabsComponent, SelectComponent, IconComponent],
  template: `
    <div class="ui-portal-page">
      <app-page-header>
        <a routerLink="/patient/settings" class="ui-btn-secondary">
          <app-icon name="settings" [size]="16" /> Account Settings
        </a>
      </app-page-header>

      <div class="ui-detail-grid">
        <div class="ui-card ui-card-body text-center lg:col-span-1">
          @if (avatarUrl()) {
            <img
              [src]="avatarUrl()"
              class="mx-auto h-24 w-24 rounded-full object-cover ring-2 ring-border"
              [alt]="displayName()"
              (error)="avatarError.set(true)"
            />
          } @else {
            <div class="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-surface-secondary ring-2 ring-border">
              <app-icon name="user" [size]="40" className="text-content-muted" />
            </div>
          }
          <h2 class="mt-4 text-lg font-semibold text-content">{{ displayName() }}</h2>
          <p class="text-sm text-content-muted">{{ displayEmail() }}</p>
          <span class="ui-badge mt-3 inline-flex items-center gap-1">
            <app-icon name="check" [size]="12" /> Verified Patient
          </span>
          <p class="mt-4 text-xs text-content-muted">Member since {{ memberSince() }}</p>
        </div>

        <div class="lg:col-span-2">
          <app-tabs
            [tabs]="profileTabs"
            [active]="activeTab()"
            (tabChange)="activeTab.set($event)"
          />

          <form [formGroup]="form" (ngSubmit)="save()" class="ui-card ui-card-body ui-form-stack">
            @if (activeTab() === 'personal') {
              <div>
                <h2 class="ui-section-title">Personal Details</h2>
                <div class="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label class="ui-label">First Name</label>
                    <input class="ui-input" formControlName="firstName" />
                  </div>
                  <div>
                    <label class="ui-label">Last Name</label>
                    <input class="ui-input" formControlName="lastName" />
                  </div>
                  <div>
                    <label class="ui-label">Email</label>
                    <input type="email" class="ui-input" formControlName="email" />
                  </div>
                  <div>
                    <label class="ui-label">Mobile</label>
                    <input class="ui-input" formControlName="mobile" />
                  </div>
                  <div>
                    <label class="ui-label">Date of Birth</label>
                    <input type="date" class="ui-input" formControlName="dob" />
                  </div>
                  <app-select label="Gender" formControlName="gender" [options]="genderOptions" />
                </div>
              </div>

              <div class="border-t border-border pt-6">
                <h2 class="ui-section-title">Address</h2>
                <div class="mt-4 grid gap-4 sm:grid-cols-2">
                  <div class="sm:col-span-2">
                    <label class="ui-label">Street Address</label>
                    <input class="ui-input" formControlName="address" />
                  </div>
                  <div>
                    <label class="ui-label">City</label>
                    <input class="ui-input" formControlName="city" />
                  </div>
                  <div>
                    <label class="ui-label">Postcode</label>
                    <input class="ui-input" formControlName="postcode" />
                  </div>
                  <div class="sm:col-span-2">
                    <app-select label="Country" formControlName="country" [options]="countryOptions" />
                  </div>
                </div>
              </div>
            }

            @if (activeTab() === 'medical') {
              <div>
                <h2 class="ui-section-title">Medical Summary</h2>
                <p class="mt-1 text-sm text-content-muted">Shared with your consulting doctors before appointments.</p>
                <textarea class="ui-input mt-4 min-h-[140px]" formControlName="medicalSummary" placeholder="Brief cancer history, current treatment, medications..."></textarea>
              </div>
            }

            @if (activeTab() === 'security') {
              <div>
                <h2 class="ui-section-title">Security & Account</h2>
                <p class="mt-1 text-sm text-content-muted">Password changes and account deletion are managed in Settings.</p>
                <div class="mt-4 flex flex-col gap-3 sm:flex-row">
                  <a routerLink="/patient/settings" class="ui-btn-secondary">
                    <app-icon name="settings" [size]="16" /> Change Password
                  </a>
                  <a routerLink="/patient/settings" class="ui-btn-danger">
                    <app-icon name="x" [size]="16" /> Delete Account
                  </a>
                </div>
              </div>
            }

            <div class="flex justify-end gap-3 border-t border-border pt-4">
              <button type="button" class="ui-btn-secondary" (click)="reset()">Reset</button>
              <button type="submit" class="ui-btn-primary" [disabled]="form.invalid || form.pristine">Save Changes</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
})
export class ProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly activeTab = signal('personal');
  readonly profileTabs = [
    { id: 'personal', label: 'Personal', icon: 'user' },
    { id: 'medical', label: 'Medical', icon: 'file-text' },
    { id: 'security', label: 'Security', icon: 'settings' },
  ];

  patient: Patient | undefined;
  readonly avatarError = signal(false);

  readonly avatarUrl = computed(() => {
    if (this.avatarError()) return '';
    return this.patient?.avatar ?? this.auth.currentUser()?.avatar ?? '';
  });

  readonly genderOptions: SelectOption[] = [
    { value: 'Female', label: 'Female' },
    { value: 'Male', label: 'Male' },
    { value: 'Other', label: 'Other' },
    { value: 'Prefer not to say', label: 'Prefer not to say' },
  ];

  readonly countryOptions: SelectOption[] = this.mock.countries.map((c) => ({ value: c, label: c }));

  readonly form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    mobile: ['', Validators.required],
    dob: ['', Validators.required],
    gender: ['', Validators.required],
    address: ['', Validators.required],
    city: ['', Validators.required],
    postcode: ['', Validators.required],
    country: ['', Validators.required],
    medicalSummary: [''],
  });

  ngOnInit(): void {
    this.loadPatient();
  }

  displayName(): string {
    const p = this.patient;
    const u = this.auth.currentUser();
    if (p) return `${p.firstName} ${p.lastName}`;
    if (u) return `${u.firstName} ${u.lastName}`;
    return '';
  }

  displayEmail(): string {
    return this.patient?.email ?? this.auth.currentUser()?.email ?? '';
  }

  memberSince(): string {
    return this.patient?.createdAt ?? this.auth.currentUser()?.createdAt ?? '';
  }

  private loadPatient(): void {
    const id = this.auth.currentUser()?.id ?? 'pat-1';
    this.patient = this.mock.getPatientById(id);
    this.avatarError.set(false);
    this.reset();
  }

  reset(): void {
    const p = this.patient;
    if (!p) return;
    this.form.reset({
      firstName: p.firstName,
      lastName: p.lastName,
      email: p.email,
      mobile: p.mobile,
      dob: p.dob,
      gender: p.gender,
      address: p.address,
      city: p.city,
      postcode: p.postcode,
      country: p.country,
      medicalSummary: p.medicalSummary ?? '',
    });
  }

  save(): void {
    if (this.form.invalid) return;
    const values = this.form.getRawValue();
    if (this.patient) Object.assign(this.patient, values);
    const user = this.auth.currentUser();
    if (user) {
      this.auth.currentUser.set({
        ...user,
        firstName: values.firstName!,
        lastName: values.lastName!,
        email: values.email!,
        mobile: values.mobile!,
        city: values.city!,
        country: values.country!,
      });
    }
    this.form.markAsPristine();
    this.toast.success('Profile updated successfully');
  }
}
