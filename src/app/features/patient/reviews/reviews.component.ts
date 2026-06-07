import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { Review } from '../../../core/models';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';
import { SelectComponent, SelectOption } from '../../../shared/components/select/select.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-patient-reviews',
  standalone: true,
  imports: [ReactiveFormsModule, StarRatingComponent, SelectComponent, IconComponent],
  template: `
    <div class="ui-portal-page">
      <div class="grid gap-6 lg:grid-cols-2">
        <div class="ui-card ui-card-body">
          <h2 class="ui-section-title">Submit a Review</h2>
          <p class="mt-1 text-sm text-content-muted">Rate your recent consultation experience</p>

          <form [formGroup]="form" (ngSubmit)="submit()" class="mt-6 space-y-4">
            <app-select
              label="Doctor"
              placeholder="Select a doctor..."
              formControlName="doctorId"
              [options]="doctorOptions()"
            />

            <div>
              <label class="ui-label">Rating</label>
              <div class="flex gap-1">
                @for (star of stars; track star) {
                  <button
                    type="button"
                    class="rounded-button p-1 transition-colors"
                    (click)="setRating(star)"
                  >
                    <app-icon
                      name="star"
                      [size]="24"
                      [className]="star <= selectedRating() ? 'text-brand-600' : 'text-content-muted/40'"
                    />
                  </button>
                }
              </div>
              @if (selectedRating()) {
                <p class="mt-1 text-xs text-content-muted">{{ ratingLabel() }}</p>
              }
            </div>

            <div>
              <label class="ui-label">Your Review</label>
              <textarea
                class="ui-input min-h-[100px]"
                formControlName="comment"
                placeholder="Share details about your consultation experience..."
              ></textarea>
            </div>

            <button type="submit" class="ui-btn-primary w-full" [disabled]="form.invalid || !selectedRating()">
              Submit Review
            </button>
          </form>
        </div>

        <div>
          <h2 class="mb-4 ui-section-title">Your Past Reviews</h2>
          @if (myReviews().length) {
            <div class="space-y-4">
              @for (review of myReviews(); track review.id) {
                <div class="ui-card ui-card-body">
                  <div class="flex items-start justify-between">
                    <div>
                      <p class="font-medium text-content">{{ review.doctorName }}</p>
                      <app-star-rating [rating]="review.rating" [showValue]="false" />
                    </div>
                    <span [class]="statusBadge(review.status)">{{ formatStatus(review.status) }}</span>
                  </div>
                  <p class="mt-3 text-sm text-content-secondary">{{ review.comment }}</p>
                  <p class="mt-2 text-xs text-content-muted">{{ review.createdAt }}</p>
                </div>
              }
            </div>
          } @else {
            <div class="ui-card ui-card-body py-12 text-center">
              <app-icon name="star" [size]="32" className="mx-auto text-content-muted" />
              <p class="mt-4 text-content-muted">You haven't submitted any reviews yet.</p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class ReviewsComponent {
  private readonly fb = inject(FormBuilder);
  private readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly stars = [1, 2, 3, 4, 5];
  readonly selectedRating = signal(0);

  readonly patientId = computed(() => this.auth.currentUser()?.id ?? 'pat-1');
  readonly patientName = computed(() => {
    const user = this.auth.currentUser();
    return user ? `${user.firstName} ${user.lastName}` : 'Emma Thompson';
  });

  readonly consultedDoctors = computed(() =>
    this.mock.doctors.filter((d) =>
      this.mock.bookings.some(
        (b) => b.patientId === this.patientId() && b.doctorId === d.id && b.status === 'completed'
      )
    )
  );

  readonly doctorOptions = computed((): SelectOption[] => [
    { value: '', label: 'Select a doctor...' },
    ...this.consultedDoctors().map((d) => ({
      value: d.id,
      label: `Dr. ${d.firstName} ${d.lastName} — ${d.speciality}`,
    })),
  ]);

  readonly myReviews = signal<Review[]>([]);

  readonly form = this.fb.group({
    doctorId: ['', Validators.required],
    comment: ['', [Validators.required, Validators.minLength(10)]],
  });

  constructor() {
    this.refreshReviews();
  }

  private refreshReviews(): void {
    this.myReviews.set(
      this.mock.reviews.filter((r) => r.patientName === this.patientName())
    );
  }

  setRating(star: number): void {
    this.selectedRating.set(star);
  }

  ratingLabel(): string {
    const labels = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];
    return labels[this.selectedRating()] ?? '';
  }

  submit(): void {
    if (this.form.invalid || !this.selectedRating()) return;
    const { doctorId, comment } = this.form.getRawValue();
    const doctor = this.mock.getDoctorById(doctorId!);
    if (!doctor) return;

    const review: Review = {
      id: 'rev-' + Date.now(),
      patientName: this.patientName(),
      doctorId: doctor.id,
      doctorName: `Dr. ${doctor.firstName} ${doctor.lastName}`,
      rating: this.selectedRating(),
      comment: comment!,
      status: 'pending',
      createdAt: new Date().toISOString().split('T')[0],
    };

    this.mock.reviews.unshift(review);
    this.refreshReviews();
    this.form.reset();
    this.selectedRating.set(0);
    this.toast.success('Review submitted for moderation');
  }

  formatStatus(status: Review['status']): string {
    const labels: Record<Review['status'], string> = {
      pending: 'Pending Approval',
      approved: 'Published',
      rejected: 'Rejected',
    };
    return labels[status];
  }

  statusBadge(status: Review['status']): string {
    const map: Record<Review['status'], string> = {
      pending: 'ui-badge-warning',
      approved: 'ui-badge-success',
      rejected: 'ui-badge-danger',
    };
    return map[status];
  }
}
