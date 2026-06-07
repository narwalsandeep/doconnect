import { Component, Input, OnDestroy, OnInit, inject } from '@angular/core';
import { PageContextService } from '../../../core/services/page-context.service';
import { RouterLink } from '@angular/router';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { Booking, Doctor, Review } from '../../../core/models';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';

@Component({
  selector: 'app-doctor-detail',
  standalone: true,
  imports: [RouterLink, PageHeaderComponent, StarRatingComponent],
  template: `
    @if (doctor) {
      <div class="ui-portal-page">
        <app-page-header
          [breadcrumbs]="[
            { label: 'Admin', route: '/admin/dashboard' },
            { label: 'Doctors', route: '/admin/doctors' },
            { label: doctor.firstName + ' ' + doctor.lastName },
          ]"
        >
          @if (doctor.isActive) {
            <button type="button" class="ui-btn-secondary" (click)="toggleActive()">Deactivate</button>
          } @else {
            <button type="button" class="ui-btn-primary" (click)="toggleActive()">Activate</button>
          }
        </app-page-header>

        <div class="ui-detail-grid">
          <div class="ui-form-stack lg:col-span-2">
            <div class="ui-card ui-card-body">
              <div class="flex gap-6">
                <img [src]="doctor.avatar" class="h-24 w-24 rounded-full" alt="" />
                <div class="flex-1">
                  <app-star-rating [rating]="doctor.rating" [count]="doctor.reviewCount" />
                  <div class="mt-3 flex flex-wrap gap-2">
                    @if (doctor.isActive) {
                      <span class="ui-badge-success">Active</span>
                    } @else {
                      <span class="ui-badge-neutral">Inactive</span>
                    }
                    @if (doctor.isVerified) {
                      <span class="ui-badge-info">Verified</span>
                    }
                    @if (doctor.searchVisible) {
                      <span class="ui-badge-neutral">Search visible</span>
                    }
                  </div>
                  <p class="mt-4 text-content-secondary">{{ doctor.bio }}</p>
                </div>
              </div>
            </div>

            <div class="ui-card ui-card-body">
              <h3 class="font-semibold text-content">Professional Details</h3>
              <dl class="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt class="text-sm text-content-muted">Registration No.</dt>
                  <dd class="mt-0.5 font-medium">{{ doctor.registrationNo }}</dd>
                </div>
                <div>
                  <dt class="text-sm text-content-muted">Experience</dt>
                  <dd class="mt-0.5 font-medium">{{ doctor.experience }}</dd>
                </div>
                <div>
                  <dt class="text-sm text-content-muted">Email</dt>
                  <dd class="mt-0.5 font-medium">{{ doctor.email }}</dd>
                </div>
                <div>
                  <dt class="text-sm text-content-muted">Mobile</dt>
                  <dd class="mt-0.5 font-medium">{{ doctor.mobile }}</dd>
                </div>
                <div>
                  <dt class="text-sm text-content-muted">Timezone</dt>
                  <dd class="mt-0.5 font-medium">{{ doctor.timezone }}</dd>
                </div>
                <div>
                  <dt class="text-sm text-content-muted">Joined</dt>
                  <dd class="mt-0.5 font-medium">{{ doctor.createdAt }}</dd>
                </div>
              </dl>
            </div>

            <div class="ui-card ui-card-body">
              <h3 class="font-semibold text-content">Recent Bookings</h3>
              <div class="mt-4 divide-y divide-border">
                @for (booking of bookings; track booking.id) {
                  <div class="flex items-center justify-between py-3">
                    <div>
                      <p class="text-sm font-medium">{{ booking.patientName }}</p>
                      <p class="text-xs text-content-muted">{{ booking.date }} · {{ booking.time }}</p>
                    </div>
                    <span [class]="statusBadge(booking.status)">{{ booking.status }}</span>
                  </div>
                } @empty {
                  <p class="py-4 text-sm text-content-muted">No bookings yet.</p>
                }
              </div>
            </div>

            <div class="ui-card ui-card-body">
              <h3 class="font-semibold text-content">Reviews</h3>
              <div class="mt-4 space-y-4">
                @for (review of reviews; track review.id) {
                  <div class="border-b border-border pb-4 last:border-0">
                    <app-star-rating [rating]="review.rating" [showValue]="false" />
                    <p class="mt-2 text-sm text-content-secondary">{{ review.comment }}</p>
                    <p class="mt-1 text-xs text-content-muted">— {{ review.patientName }} · {{ review.createdAt }}</p>
                  </div>
                } @empty {
                  <p class="text-sm text-content-muted">No reviews yet.</p>
                }
              </div>
            </div>
          </div>

          <div class="space-y-6">
            <div class="ui-card ui-card-body">
              <h3 class="font-semibold text-content">Consultation Fees</h3>
              <div class="mt-4 space-y-3">
                <div class="flex justify-between">
                  <span class="text-content-muted">First Visit</span>
                  <span class="font-bold">{{ doctor.currency }} {{ doctor.firstVisitFee }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-content-muted">Follow-up</span>
                  <span class="font-bold">{{ doctor.currency }} {{ doctor.followUpFee }}</span>
                </div>
              </div>
            </div>

            <div class="ui-card ui-card-body">
              <h3 class="font-semibold text-content">MDT Teams</h3>
              <div class="mt-4 space-y-2">
                @for (team of teams; track team.id) {
                  <div class="rounded-button bg-surface-secondary px-3 py-2 text-sm">
                    <p class="font-medium">{{ team.name }}</p>
                    <p class="text-xs text-content-muted">{{ team.city }}, {{ team.country }}</p>
                  </div>
                } @empty {
                  <p class="text-sm text-content-muted">Not assigned to any team.</p>
                }
              </div>
            </div>

            <div class="ui-card ui-card-body">
              <h3 class="font-semibold text-content">Stats</h3>
              <dl class="mt-4 space-y-3">
                <div class="flex justify-between text-sm">
                  <dt class="text-content-muted">Total bookings</dt>
                  <dd class="font-medium">{{ bookings.length }}</dd>
                </div>
                <div class="flex justify-between text-sm">
                  <dt class="text-content-muted">Average rating</dt>
                  <dd class="font-medium">{{ doctor.rating || 'N/A' }}</dd>
                </div>
                <div class="flex justify-between text-sm">
                  <dt class="text-content-muted">Review count</dt>
                  <dd class="font-medium">{{ doctor.reviewCount }}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    } @else {
      <div class="ui-portal-page">
        <div class="ui-card ui-card-body text-center">
          <p class="text-content-muted">Doctor not found.</p>
          <a routerLink="/admin/doctors" class="ui-btn-primary mt-4">Back to Doctors</a>
        </div>
      </div>
    }
  `,
})
export class DoctorDetailComponent implements OnInit, OnDestroy {
  @Input({ required: true }) id!: string;

  private readonly mock = inject(MockDataService);
  private readonly toast = inject(ToastService);
  private readonly pageContext = inject(PageContextService);

  doctor: Doctor | undefined;
  bookings: Booking[] = [];
  reviews: Review[] = [];
  teams = this.mock.teams;

  ngOnInit(): void {
    this.loadDoctor();
  }

  ngOnDestroy(): void {
    this.pageContext.clearOverride();
  }

  toggleActive(): void {
    if (!this.doctor) return;
    this.doctor.isActive = !this.doctor.isActive;
    const action = this.doctor.isActive ? 'activated' : 'deactivated';
    this.toast.success(`Dr. ${this.doctor.firstName} ${this.doctor.lastName} ${action}`);
  }

  statusBadge(status: string): string {
    const map: Record<string, string> = {
      confirmed: 'ui-badge-success',
      completed: 'ui-badge-info',
      cancelled: 'ui-badge-danger',
      pending_payment: 'ui-badge-warning',
      in_progress: 'ui-badge-info',
    };
    return `ui-badge ${map[status] ?? 'ui-badge-neutral'}`;
  }

  private loadDoctor(): void {
    this.doctor = this.mock.getDoctorById(this.id);
    if (this.doctor) {
      this.pageContext.set({
        title: 'Dr. ' + this.doctor.firstName + ' ' + this.doctor.lastName,
        subtitle:
          this.doctor.speciality + ' · ' + this.doctor.city + ', ' + this.doctor.country,
      });
    }
    this.bookings = this.mock.bookings.filter((b) => b.doctorId === this.id);
    this.reviews = this.mock.reviews.filter((r) => r.doctorId === this.id);
    this.teams = this.mock.teams.filter((t) => t.doctorIds.includes(this.id));
  }
}
