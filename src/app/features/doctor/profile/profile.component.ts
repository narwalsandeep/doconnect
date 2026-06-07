import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { SAMPLE_CLINIC_ADDRESS } from '../../../core/config/sample-data.config';
import { ToastService } from '../../../core/services/toast.service';
import { TabsComponent } from '../../../shared/components/tabs/tabs.component';
import { SwitchComponent } from '../../../shared/components/switch/switch.component';
import { SelectComponent, SelectOption } from '../../../shared/components/select/select.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { Doctor } from '../../../core/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule, TabsComponent, SwitchComponent, SelectComponent, IconComponent],
  template: `
    <div class="ui-portal-page">
      <div class="ui-detail-grid">
        <div class="ui-card ui-card-body text-center lg:col-span-1">
          @if (form.avatar) {
            <img [src]="form.avatar" class="mx-auto h-24 w-24 rounded-full object-cover ring-2 ring-border" alt="" />
          } @else {
            <div class="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-surface-secondary ring-2 ring-border">
              <app-icon name="user" [size]="40" className="text-content-muted" />
            </div>
          }
          <h2 class="mt-4 text-lg font-semibold text-content">Dr. {{ form.firstName }} {{ form.lastName }}</h2>
          <p class="text-sm text-content-muted">{{ form.speciality }}</p>
          <label class="ui-btn-secondary mt-4 inline-flex cursor-pointer">
            <app-icon name="pen-line" [size]="14" /> Upload Photo
            <input type="file" class="hidden" accept="image/*" (change)="onPhotoSelect($event)" />
          </label>
        </div>

        <div class="lg:col-span-2">
          <app-tabs [tabs]="profileTabs" [active]="activeTab()" (tabChange)="activeTab.set($event)" />

          <form class="ui-card ui-card-body ui-form-stack" (ngSubmit)="save()">
            @if (activeTab() === 'personal') {
              <div>
                <h2 class="ui-section-title">Personal Details</h2>
                <div class="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label class="ui-label">First Name</label>
                    <input class="ui-input" [(ngModel)]="form.firstName" name="firstName" required />
                  </div>
                  <div>
                    <label class="ui-label">Last Name</label>
                    <input class="ui-input" [(ngModel)]="form.lastName" name="lastName" required />
                  </div>
                  <div>
                    <label class="ui-label">Email</label>
                    <input type="email" class="ui-input" [(ngModel)]="form.email" name="email" />
                  </div>
                  <div>
                    <label class="ui-label">Mobile</label>
                    <input class="ui-input" [(ngModel)]="form.mobile" name="mobile" />
                  </div>
                  <app-select label="Speciality" [(ngModel)]="form.speciality" name="speciality" [options]="specialityOptions" />
                  <div>
                    <label class="ui-label">Registration Number</label>
                    <input class="ui-input" [(ngModel)]="form.registrationNo" name="registrationNo" />
                  </div>
                </div>
              </div>
            }

            @if (activeTab() === 'clinic') {
              <div>
                <h2 class="ui-section-title">Clinic & Location</h2>
                <div class="mt-4 grid gap-4 sm:grid-cols-2">
                  <app-select label="Country" [(ngModel)]="form.country" name="country" [options]="countryOptions" />
                  <div>
                    <label class="ui-label">City</label>
                    <input class="ui-input" [(ngModel)]="form.city" name="city" />
                  </div>
                  <div class="sm:col-span-2">
                    <label class="ui-label">Clinic Address</label>
                    <input class="ui-input" [(ngModel)]="form.address" name="address" />
                  </div>
                  <div>
                    <label class="ui-label">Postcode</label>
                    <input class="ui-input" [(ngModel)]="form.postcode" name="postcode" />
                  </div>
                  <app-select label="Timezone" [(ngModel)]="form.timezone" name="timezone" [options]="timezoneOptions" />
                </div>
              </div>
            }

            @if (activeTab() === 'public') {
              <div>
                <h2 class="ui-section-title">Public Profile</h2>
                <div class="mt-4 space-y-4">
                  <div>
                    <label class="ui-label">Bio</label>
                    <textarea class="ui-input min-h-[120px]" [(ngModel)]="form.bio" name="bio"></textarea>
                    <p class="mt-1 text-sm text-content-muted">Shown on your public doctor profile and search results.</p>
                  </div>
                  <div class="ui-setting-row" [formGroup]="visibilityForm">
                    <div>
                      <p class="font-medium text-content">Search Visibility</p>
                      <p class="text-sm text-content-muted">Show your profile in patient search results</p>
                    </div>
                    <app-switch formControlName="searchVisible" />
                  </div>
                </div>
              </div>
            }

            <div class="flex justify-end gap-2 border-t border-border pt-4">
              <button type="button" class="ui-btn-secondary" (click)="reset()">Reset</button>
              <button type="submit" class="ui-btn-primary">Save Profile</button>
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

  readonly doctorId = computed(() => this.auth.currentUser()?.id ?? 'doc-1');
  readonly activeTab = signal('personal');

  readonly profileTabs = [
    { id: 'personal', label: 'Personal', icon: 'user' },
    { id: 'clinic', label: 'Clinic', icon: 'map-pin' },
    { id: 'public', label: 'Public Profile', icon: 'globe' },
  ];

  private doctor?: Doctor;
  form = {
    avatar: '',
    firstName: '',
    lastName: '',
    email: '',
    mobile: '',
    speciality: '',
    registrationNo: '',
    bio: '',
    country: '',
    city: '',
    address: '',
    postcode: '',
    timezone: '',
    searchVisible: true,
  };

  readonly visibilityForm = this.fb.group({ searchVisible: [true] });

  readonly specialityOptions: SelectOption[] = this.mock.specialities.map((s) => ({ value: s, label: s }));
  readonly countryOptions: SelectOption[] = this.mock.countries.map((c) => ({ value: c, label: c }));
  readonly timezoneOptions: SelectOption[] = [
    { value: 'Europe/London', label: 'Europe/London', description: 'GMT' },
    { value: 'Asia/Kolkata', label: 'Asia/Kolkata', description: 'IST' },
    { value: 'America/New_York', label: 'America/New_York', description: 'EST' },
    { value: 'Asia/Dubai', label: 'Asia/Dubai', description: 'GST' },
  ];

  ngOnInit(): void {
    this.reset();
  }

  onPhotoSelect(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.toast.show(`Photo "${file.name}" selected. Upload will be processed on save.`, 'info');
    }
  }

  save(): void {
    this.form.searchVisible = this.visibilityForm.getRawValue().searchVisible ?? true;
    this.toast.success('Profile updated successfully. Changes may require admin approval.');
  }

  reset(): void {
    this.doctor = this.mock.getDoctorById(this.doctorId());
    if (this.doctor) {
      this.form = {
        avatar: this.doctor.avatar ?? '',
        firstName: this.doctor.firstName,
        lastName: this.doctor.lastName,
        email: this.doctor.email,
        mobile: this.doctor.mobile,
        speciality: this.doctor.speciality,
        registrationNo: this.doctor.registrationNo,
        bio: this.doctor.bio,
        country: this.doctor.country,
        city: this.doctor.city,
        address: SAMPLE_CLINIC_ADDRESS.line,
        postcode: SAMPLE_CLINIC_ADDRESS.postcode,
        timezone: this.doctor.timezone,
        searchVisible: this.doctor.searchVisible,
      };
      this.visibilityForm.patchValue({ searchVisible: this.doctor.searchVisible });
    }
  }
}
