import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { Team } from '../../../core/models';

@Component({
  selector: 'app-teams',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="ui-portal-page">
      <div class="ui-detail-grid">
        <div class="ui-form-stack lg:col-span-2">
          @for (team of teams; track team.id) {
            <div class="ui-card ui-card-body">
              <div class="flex items-start justify-between">
                <div>
                  <h3 class="font-semibold text-content">{{ team.name }}</h3>
                  <p class="mt-1 text-sm text-content-muted">{{ team.city }}, {{ team.country }}</p>
                </div>
                <span class="font-bold text-brand-600">{{ team.currency }} {{ team.totalFee }}</span>
              </div>
              <div class="mt-4">
                <p class="text-sm font-medium text-content-secondary">Team Members</p>
                <div class="mt-2 flex flex-wrap gap-2">
                  @for (name of team.doctorNames; track name) {
                    <span class="ui-badge-neutral">{{ name }}</span>
                  }
                </div>
              </div>
            </div>
          } @empty {
            <div class="ui-card ui-card-body text-center text-content-muted">No teams configured yet.</div>
          }
        </div>

        <div class="ui-card ui-card-body h-fit">
          <h3 class="font-semibold text-content">Create MDT Team</h3>
          <p class="mt-1 text-sm text-content-muted">Configure a new multidisciplinary team</p>

          <form class="mt-6 space-y-4" [formGroup]="form" (ngSubmit)="createTeam()">
            <div>
              <label class="ui-label">Team Name</label>
              <input type="text" class="ui-input" formControlName="name" placeholder="e.g. London MDT — Lung Cancer" />
            </div>
            <div>
              <label class="ui-label">City</label>
              <input type="text" class="ui-input" formControlName="city" placeholder="London" />
            </div>
            <div>
              <label class="ui-label">Country</label>
              <select class="ui-input" formControlName="country">
                @for (c of mock.countries; track c) {
                  <option [value]="c">{{ c }}</option>
                }
              </select>
            </div>
            <div>
              <label class="ui-label">Doctors</label>
              <div class="max-h-40 space-y-2 overflow-y-auto rounded-button border border-border p-3">
                @for (doc of mock.doctors; track doc.id) {
                  <label class="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      [checked]="selectedDoctorIds.includes(doc.id)"
                      (change)="toggleDoctor(doc.id, $event)"
                      class="rounded border-border"
                    />
                    Dr. {{ doc.firstName }} {{ doc.lastName }}
                    <span class="text-content-muted">({{ doc.speciality }})</span>
                  </label>
                }
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="ui-label">Total Fee</label>
                <input type="number" class="ui-input" formControlName="totalFee" min="0" />
              </div>
              <div>
                <label class="ui-label">Currency</label>
                <select class="ui-input" formControlName="currency">
                  <option value="GBP">GBP</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="INR">INR</option>
                  <option value="AED">AED</option>
                </select>
              </div>
            </div>
            <button type="submit" class="ui-btn-primary w-full" [disabled]="form.invalid || selectedDoctorIds.length < 2">
              Create Team
            </button>
            @if (selectedDoctorIds.length < 2) {
              <p class="text-xs text-content-muted">Select at least 2 doctors for an MDT team.</p>
            }
          </form>
        </div>
      </div>
    </div>
  `,
})
export class TeamsComponent {
  private readonly fb = inject(FormBuilder);
  readonly mock = inject(MockDataService);
  private readonly toast = inject(ToastService);

  teams: Team[] = this.mock.teams.map((t) => ({ ...t }));
  selectedDoctorIds: string[] = [];

  readonly form = this.fb.group({
    name: ['', Validators.required],
    city: ['', Validators.required],
    country: [this.mock.countries[0], Validators.required],
    totalFee: [250, [Validators.required, Validators.min(1)]],
    currency: ['GBP', Validators.required],
  });

  toggleDoctor(id: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      this.selectedDoctorIds = [...this.selectedDoctorIds, id];
    } else {
      this.selectedDoctorIds = this.selectedDoctorIds.filter((d) => d !== id);
    }
  }

  createTeam(): void {
    if (this.form.invalid || this.selectedDoctorIds.length < 2) return;

    const { name, city, country, totalFee, currency } = this.form.getRawValue();
    const doctorNames = this.selectedDoctorIds.map((id) => {
      const doc = this.mock.getDoctorById(id)!;
      return `Dr. ${doc.firstName} ${doc.lastName}`;
    });

    const team: Team = {
      id: `team-${Date.now()}`,
      name: name!,
      city: city!,
      country: country!,
      doctorIds: [...this.selectedDoctorIds],
      doctorNames,
      totalFee: totalFee!,
      currency: currency!,
    };

    this.teams = [team, ...this.teams];
    this.form.reset({ country: this.mock.countries[0], totalFee: 250, currency: 'GBP' });
    this.selectedDoctorIds = [];
    this.toast.success(`MDT team "${team.name}" created`);
  }
}
