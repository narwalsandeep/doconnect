import { Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Doctor } from '../../../../core/models';
import { AuthService } from '../../../../core/services/auth.service';
import { IconComponent } from '../../icon/icon.component';
import { StarRatingComponent } from '../../star-rating/star-rating.component';

export type DoctorCardLayout = 'card' | 'row';

@Component({
  selector: 'app-doctor-card',
  standalone: true,
  imports: [RouterLink, IconComponent, StarRatingComponent],
  template: `
    @if (layout === 'row') {
      <article class="ui-doctor-card ui-doctor-card-row group">
        <div class="ui-doctor-card-row-body">
          <div class="ui-doctor-card-row-start">
            <div class="relative shrink-0">
              <img [src]="doctor.avatar" class="ui-doctor-card-row-avatar" alt="" />
              @if (doctor.isVerified) {
                <span class="ui-doctor-card-row-verified" title="Verified">
                  <app-icon name="badge-check" [size]="12" />
                </span>
              }
            </div>
          </div>

          <div class="ui-doctor-card-row-main">
            <div class="ui-doctor-card-row-head">
              <div class="min-w-0">
                <h3 class="ui-doctor-card-row-name">
                  Dr. {{ doctor.firstName }} {{ doctor.lastName }}
                </h3>
                <p class="ui-doctor-card-row-sub">
                  <span class="text-brand-600">{{ doctor.speciality }}</span>
                  <span class="ui-doctor-card-row-dot" aria-hidden="true">·</span>
                  <span>{{ doctor.city }}, {{ doctor.country }}</span>
                  <span class="ui-doctor-card-row-dot" aria-hidden="true">·</span>
                  <span>{{ doctor.experience }}</span>
                </p>
              </div>
              <app-star-rating
                [rating]="doctor.rating"
                [count]="doctor.reviewCount"
                [size]="12"
                class="shrink-0"
              />
            </div>

            <p class="ui-doctor-card-row-bio">{{ doctor.bio }}</p>

            @if (matchReason) {
              <p class="ui-ai-match-reason">
                <app-icon name="sparkles" [size]="12" className="ui-icon-accent" />
                {{ matchReason }}
              </p>
            }

            <div class="ui-doctor-card-row-meta">
              <span class="ui-doctor-card-row-meta-item">
                <app-icon name="clock" [size]="12" className="ui-icon-accent" />
                {{ nextSlot }}
              </span>
              <span class="ui-doctor-card-row-meta-item">
                <app-icon name="file-text" [size]="12" className="ui-icon-accent" />
                {{ doctor.registrationNo }}
              </span>
              @for (tag of rowTags; track tag) {
                <span class="ui-doctor-card-tag">{{ tag }}</span>
              }
            </div>
          </div>

          <div class="ui-doctor-card-row-aside">
            <div class="ui-doctor-card-row-fee">
              <p class="ui-doctor-card-row-fee-value">{{ doctor.currency }} {{ doctor.firstVisitFee }}</p>
              <p class="ui-doctor-card-row-fee-follow">Follow-up {{ doctor.currency }} {{ doctor.followUpFee }}</p>
            </div>
            <div class="ui-doctor-card-row-actions">
              <a [routerLink]="['/doctors', doctor.id]" class="ui-btn-secondary ui-btn-control ui-doctor-card-row-btn">
                Profile
              </a>
              <a [routerLink]="bookRoute" class="ui-btn-primary ui-btn-control ui-doctor-card-row-btn">
                <app-icon name="calendar" [size]="14" /> Book
              </a>
            </div>
          </div>
        </div>
      </article>
    } @else {
      <article class="ui-doctor-card group">
        <div class="ui-doctor-card-accent"></div>
        <div class="ui-doctor-card-body">
          <div class="flex items-start gap-4">
            <div class="relative shrink-0">
              <img [src]="doctor.avatar" class="ui-doctor-card-avatar" alt="" />
              @if (doctor.isVerified) {
                <span class="ui-doctor-card-verified" title="Verified">
                  <app-icon name="badge-check" [size]="14" />
                </span>
              }
            </div>
            <div class="min-w-0 flex-1">
              <h3 class="text-lg font-semibold tracking-tight text-content">
                Dr. {{ doctor.firstName }} {{ doctor.lastName }}
              </h3>
              <p class="mt-0.5 text-sm font-medium text-brand-600">{{ doctor.speciality }}</p>
              <p class="mt-1 flex items-center gap-1.5 text-xs text-content-muted">
                <app-icon name="map-pin" [size]="12" />
                {{ doctor.city }}, {{ doctor.country }}
              </p>
              <app-star-rating [rating]="doctor.rating" [count]="doctor.reviewCount" class="mt-2 block" />
            </div>
          </div>

          <p class="ui-doctor-card-bio">{{ doctor.bio }}</p>

          <div class="mt-4 flex flex-wrap gap-2">
            @for (tag of tags; track tag) {
              <span class="ui-doctor-card-tag">{{ tag }}</span>
            }
          </div>

          <div class="ui-doctor-card-meta">
            <div class="flex items-center gap-2 text-xs text-content-muted">
              <app-icon name="clock" [size]="14" className="ui-icon-accent" />
              <span>Next: <strong class="text-content-secondary">{{ nextSlot }}</strong></span>
            </div>
            <div class="text-right">
              <p class="text-[10px] uppercase tracking-wide text-content-muted">From</p>
              <p class="text-lg font-semibold text-content">{{ doctor.currency }} {{ doctor.firstVisitFee }}</p>
            </div>
          </div>

          <div class="ui-doctor-card-actions">
            <a [routerLink]="['/doctors', doctor.id]" class="ui-btn-secondary flex-1">View Profile</a>
            <a [routerLink]="bookRoute" class="ui-btn-primary flex-1">
              <app-icon name="calendar" [size]="16" /> Book
            </a>
          </div>
        </div>
      </article>
    }
  `,
})
export class DoctorCardComponent {
  private readonly auth = inject(AuthService);

  @Input({ required: true }) doctor!: Doctor;
  @Input() nextSlot = 'Check availability';
  @Input() bookRoutePrefix = '/patient/book';
  @Input() layout: DoctorCardLayout = 'card';
  @Input() matchReason?: string;

  get bookRoute(): string[] {
    if (this.bookRoutePrefix !== '/patient/book') {
      return [this.bookRoutePrefix, this.doctor.id];
    }
    if (this.auth.isAuthenticated() && this.auth.currentUser()?.role === 'patient') {
      return ['/patient/book', this.doctor.id];
    }
    return ['/auth/signup'];
  }

  get tags(): string[] {
    const tags = [this.doctor.experience + ' experience'];
    if (this.doctor.serviceTypes?.length) {
      tags.push(...this.doctor.serviceTypes.slice(0, 2));
    }
    return tags;
  }

  get rowTags(): string[] {
    const tags: string[] = [];
    if (this.doctor.serviceTypes?.length) {
      tags.push(...this.doctor.serviceTypes.slice(0, 2));
      if (this.doctor.serviceTypes.length > 2) {
        tags.push(`+${this.doctor.serviceTypes.length - 2}`);
      }
    }
    return tags;
  }
}
