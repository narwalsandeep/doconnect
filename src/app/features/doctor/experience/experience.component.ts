import { Component, computed, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { IconComponent } from '../../../shared/components/icon/icon.component';

interface ExperienceDocument {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
  status: 'verified' | 'pending' | 'rejected';
}

@Component({
  selector: 'app-experience',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    <div class="ui-portal-page max-w-3xl">
      <form class="ui-card ui-card-body mb-6 space-y-5" (ngSubmit)="saveExperience()">
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="ui-label">Years of Experience</label>
            <input class="ui-input" [(ngModel)]="form.experience" name="experience" />
          </div>
          <div>
            <label class="ui-label">Primary Qualification</label>
            <input class="ui-input" [(ngModel)]="form.qualification" name="qualification" placeholder="e.g. MBBS, MD Oncology" />
          </div>
        </div>

        <div>
          <label class="ui-label">Medical School / University</label>
          <input class="ui-input" [(ngModel)]="form.medicalSchool" name="medicalSchool" />
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="ui-label">Year of Graduation</label>
            <input type="number" class="ui-input" [(ngModel)]="form.graduationYear" name="graduationYear" />
          </div>
          <div>
            <label class="ui-label">Fellowship / Sub-speciality</label>
            <input class="ui-input" [(ngModel)]="form.fellowship" name="fellowship" />
          </div>
        </div>

        <div>
          <label class="ui-label">Current Hospital / Institution</label>
          <input class="ui-input" [(ngModel)]="form.institution" name="institution" />
        </div>

        <div>
          <label class="ui-label">Professional Memberships</label>
          <textarea class="ui-input min-h-[80px]" [(ngModel)]="form.memberships" name="memberships" rows="3"></textarea>
        </div>

        <div class="flex justify-end">
          <button type="submit" class="ui-btn-primary">Save Experience</button>
        </div>
      </form>

      <div class="ui-card">
        <div class="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 class="ui-section-title">Uploaded Documents</h2>
          <label class="ui-btn-secondary cursor-pointer text-sm">
            Upload Document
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
                  <p class="text-xs text-content-muted">{{ doc.type }} · Uploaded {{ doc.uploadedAt }}</p>
                </div>
              </div>
              <span
                class="ui-badge"
                [class.ui-badge-success]="doc.status === 'verified'"
                [class.ui-badge-warning]="doc.status === 'pending'"
                [class.ui-badge-danger]="doc.status === 'rejected'"
              >
                {{ doc.status }}
              </span>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class ExperienceComponent implements OnInit {
  readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly doctorId = computed(() => this.auth.currentUser()?.id ?? 'doc-1');

  form = {
    experience: '',
    qualification: '',
    medicalSchool: '',
    graduationYear: 2006,
    fellowship: '',
    institution: '',
    memberships: '',
  };

  documents: ExperienceDocument[] = [];

  ngOnInit(): void {
    const doctor = this.mock.getDoctorById(this.doctorId());
    this.form = {
      experience: doctor?.experience ?? '',
      qualification: 'MBBS, MRCP, FRCP',
      medicalSchool: 'Sample University Medical School',
      graduationYear: 2006,
      fellowship: 'Medical Oncology Fellowship — Sample Oncology Centre',
      institution: 'Sample NHS Foundation Trust',
      memberships: 'ESMO, ASCO, Royal College of Physicians',
    };
    this.documents = [
      { id: 'exp-1', name: 'Medical Degree Certificate', type: 'PDF', uploadedAt: '2024-06-20', status: 'verified' },
      { id: 'exp-2', name: 'GMC Registration Certificate', type: 'PDF', uploadedAt: '2024-06-20', status: 'verified' },
      { id: 'exp-3', name: 'Specialist Certificate — Oncology', type: 'PDF', uploadedAt: '2024-07-01', status: 'verified' },
      { id: 'exp-4', name: 'Professional Indemnity Insurance', type: 'PDF', uploadedAt: '2026-01-15', status: 'pending' },
    ];
  }

  saveExperience(): void {
    this.toast.success('Experience details saved successfully.');
  }

  onUpload(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.documents = [
        {
          id: 'exp-new',
          name: file.name,
          type: file.type.includes('pdf') ? 'PDF' : 'Image',
          uploadedAt: new Date().toISOString().split('T')[0],
          status: 'pending',
        },
        ...this.documents,
      ];
      this.toast.show('Document uploaded. Pending admin verification.', 'info');
    }
  }
}
