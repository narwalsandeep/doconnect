import { Component, inject, Input, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { PublicHeroComponent } from '../../../shared/components/public/public-hero/public-hero.component';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { formatNextSlot } from '../../../shared/utils/doctor-search.util';

@Component({
  selector: 'app-doctor-profile',
  standalone: true,
  imports: [RouterLink, PublicHeroComponent, StarRatingComponent, IconComponent],
  template: `
    @if (doctor) {
      <app-public-hero
        variant="minimal"
        [compact]="true"
        backLink="/find-doctors"
        backLabel="Back to search"
      >
        <div heroPrefix class="mt-6 flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-12">
          <div class="relative shrink-0">
            <img [src]="doctor.avatar" class="h-32 w-32 rounded-full object-cover ring-4 ring-surface shadow-elevated sm:h-40 sm:w-40" alt="" />
            @if (doctor.isVerified) {
              <span class="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full ui-surface-brand shadow-sm">
                <app-icon name="badge-check" [size]="16" className="ui-icon-inherit" />
              </span>
            }
          </div>
          <div class="min-w-0 flex-1">
            <span class="ui-badge-brand">{{ doctor.speciality }}</span>
            <h1 class="ui-public-heading mt-4 text-3xl sm:text-4xl">
              Dr. {{ doctor.firstName }} {{ doctor.lastName }}
            </h1>
            <p class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-content-muted">
              <span class="flex items-center gap-1.5"><app-icon name="map-pin" [size]="14" /> {{ doctor.city }}, {{ doctor.country }}</span>
              <span class="flex items-center gap-1.5"><app-icon name="briefcase" [size]="14" /> {{ doctor.experience }} experience</span>
              <span class="flex items-center gap-1.5"><app-icon name="file-text" [size]="14" /> Reg. {{ doctor.registrationNo }}</span>
            </p>
            <app-star-rating [rating]="doctor.rating" [count]="doctor.reviewCount" class="mt-4 block" />
            <p class="mt-6 max-w-3xl text-base leading-relaxed text-content-secondary">{{ doctor.bio }}</p>
            @if (doctor.serviceTypes?.length) {
              <div class="mt-6 flex flex-wrap gap-2">
                @for (svc of doctor.serviceTypes; track svc) {
                  <span class="ui-doctor-card-tag">{{ svc }}</span>
                }
              </div>
            }
            <div class="mt-8 flex flex-wrap gap-3">
              <a [routerLink]="bookRoute" class="ui-btn-primary px-6 py-3">
                <app-icon name="calendar" [size]="16" /> Book Consultation
              </a>
              <a routerLink="/contact" class="ui-btn-secondary px-6 py-3">Ask a question</a>
            </div>
          </div>
        </div>
      </app-public-hero>

      <section class="ui-public-section pt-8">
        <div class="ui-public-container grid gap-8 lg:grid-cols-12">
          <div class="space-y-8 lg:col-span-8">
            <div class="ui-card ui-card-body">
              <h2 class="text-lg font-semibold text-content">About this specialist</h2>
              <p class="mt-4 leading-relaxed text-content-secondary">{{ doctor.bio }}</p>
              <div class="mt-8 grid gap-4 sm:grid-cols-3">
                <div class="rounded-card border border-border bg-surface-secondary p-4 text-center">
                  <app-icon name="star" [size]="22" className="mx-auto ui-icon-accent" />
                  <p class="mt-2 text-xl font-semibold text-content">{{ doctor.rating }}</p>
                  <p class="text-xs text-content-muted">Average rating</p>
                </div>
                <div class="rounded-card border border-border bg-surface-secondary p-4 text-center">
                  <app-icon name="message-square" [size]="22" className="mx-auto ui-icon-accent" />
                  <p class="mt-2 text-xl font-semibold text-content">{{ doctor.reviewCount }}</p>
                  <p class="text-xs text-content-muted">Patient reviews</p>
                </div>
                <div class="rounded-card border border-border bg-surface-secondary p-4 text-center">
                  <app-icon name="clock" [size]="22" className="mx-auto ui-icon-accent" />
                  <p class="mt-2 text-xl font-semibold text-content">30 min</p>
                  <p class="text-xs text-content-muted">Consultation slot</p>
                </div>
              </div>
            </div>

            <div class="ui-card ui-card-body">
              <h2 class="text-lg font-semibold text-content">Patient reviews</h2>
              <div class="mt-6 space-y-6">
                @for (r of reviews; track r.id) {
                  <div class="border-b border-border pb-6 last:border-0 last:pb-0">
                    <app-star-rating [rating]="r.rating" [showValue]="false" />
                    <p class="mt-3 text-sm leading-relaxed text-content-secondary">{{ r.comment }}</p>
                    <p class="mt-2 text-xs font-medium text-content-muted">{{ r.patientName }}</p>
                  </div>
                } @empty {
                  <p class="text-sm text-content-muted">No reviews yet — be the first after your consultation.</p>
                }
              </div>
            </div>
          </div>

          <aside class="space-y-6 lg:col-span-4">
            <div class="ui-search-panel sticky top-24">
              <h3 class="text-sm font-semibold uppercase tracking-wide text-content-muted">Consultation fees</h3>
              <div class="mt-5 space-y-4">
                <div class="flex items-end justify-between">
                  <div>
                    <p class="text-sm text-content-muted">First visit</p>
                    <p class="text-2xl font-semibold text-content">{{ doctor.currency }} {{ doctor.firstVisitFee }}</p>
                  </div>
                  <app-icon name="video" [size]="24" className="ui-icon-accent" />
                </div>
                <div class="flex items-end justify-between border-t border-border pt-4">
                  <div>
                    <p class="text-sm text-content-muted">Follow-up</p>
                    <p class="text-xl font-semibold text-content">{{ doctor.currency }} {{ doctor.followUpFee }}</p>
                  </div>
                </div>
              </div>
              <a [routerLink]="bookRoute" class="ui-btn-primary mt-6 w-full py-3">Book Now</a>
            </div>

            <div class="ui-card ui-card-body">
              <h3 class="text-sm font-semibold text-content">Upcoming availability</h3>
              <p class="mt-1 text-xs text-content-muted">48-hour advance booking · 30-min slots</p>
              <div class="mt-4 space-y-2">
                @for (slot of slots.slice(0, 5); track slot.date + slot.time) {
                  <div class="flex justify-between rounded-button border border-border px-3 py-2.5 text-sm">
                    <span class="flex items-center gap-2 text-content-secondary">
                      <app-icon name="clock" [size]="14" className="text-content-muted" />
                      {{ formatSlot(slot.date, slot.time) }}
                    </span>
                    <span [class.text-success]="slot.available" [class.text-content-muted]="!slot.available">
                      {{ slot.available ? 'Available' : 'Booked' }}
                    </span>
                  </div>
                }
              </div>
            </div>
          </aside>
        </div>
      </section>
    }
  `,
})
export class DoctorProfileComponent implements OnInit {
  @Input({ required: true }) id!: string;
  private readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);

  doctor = this.mock.getDoctorById('doc-1');
  reviews = this.mock.reviews.filter((r) => r.doctorId === 'doc-1' && r.status === 'approved');
  slots = this.mock.getAvailableSlots('doc-1');

  get bookRoute(): string[] {
    if (this.auth.isAuthenticated() && this.auth.currentUser()?.role === 'patient') {
      return ['/patient/book', this.doctor!.id];
    }
    return ['/auth/signup'];
  }

  ngOnInit(): void {
    this.doctor = this.mock.getDoctorById(this.id);
    this.reviews = this.mock.reviews.filter((r) => r.doctorId === this.id && r.status === 'approved');
    this.slots = this.mock.getAvailableSlots(this.id);
  }

  formatSlot(date: string, time: string): string {
    return formatNextSlot(date, time);
  }
}
