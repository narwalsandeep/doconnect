import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';
import { TabsComponent } from '../../../shared/components/tabs/tabs.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { Review } from '../../../core/models';

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [StarRatingComponent, TabsComponent, IconComponent],
  template: `
    <div class="ui-portal-page max-w-4xl">
      <div class="mb-6 grid gap-4 sm:grid-cols-3">
        <div class="ui-stat-card text-center">
          <div class="ui-stat-icon mx-auto">
            <app-icon name="star" [size]="18" className="ui-icon-accent" />
          </div>
          <p class="mt-3 text-3xl font-bold text-content">4.9</p>
          <app-star-rating [rating]="4.9" [showValue]="false" class="mt-1 justify-center" />
          <p class="mt-1 text-sm text-content-muted">Average Rating</p>
        </div>
        <div class="ui-stat-card text-center">
          <div class="ui-stat-icon mx-auto">
            <app-icon name="message-square" [size]="18" className="ui-icon-accent" />
          </div>
          <p class="mt-3 text-3xl font-bold text-content">{{ approved.length + pending.length }}</p>
          <p class="mt-1 text-sm text-content-muted">Total Reviews</p>
        </div>
        <div class="ui-stat-card text-center">
          <div class="ui-stat-icon mx-auto">
            <app-icon name="thumbs-up" [size]="18" className="ui-icon-accent" />
          </div>
          <p class="mt-3 text-3xl font-bold text-content">98%</p>
          <p class="mt-1 text-sm text-content-muted">Would Recommend</p>
        </div>
      </div>

      <app-tabs [tabs]="reviewTabs" [active]="activeTab()" (tabChange)="activeTab.set($event)" />

      <div class="mt-6 space-y-4">
        @if (activeTab() === 'pending') {
          @for (review of pending; track review.id) {
            <div class="ui-card ui-card-body border-l-4 border-l-warning">
              <div class="flex items-start justify-between">
                <div>
                  <app-star-rating [rating]="review.rating" [showValue]="false" />
                  <p class="mt-2 text-content-secondary">{{ review.comment }}</p>
                  <p class="mt-2 text-sm text-content-muted">{{ review.patientName }} · {{ review.createdAt }}</p>
                </div>
                <span class="ui-badge-warning">Awaiting admin</span>
              </div>
            </div>
          } @empty {
            <div class="ui-card ui-card-body py-12 text-center text-content-muted">No pending reviews.</div>
          }
        }

        @if (activeTab() === 'published') {
          @for (review of approved; track review.id) {
            <div class="ui-card ui-card-body">
              <div class="flex items-start justify-between">
                <div>
                  <app-star-rating [rating]="review.rating" [showValue]="false" />
                  <p class="mt-2 text-content-secondary">{{ review.comment }}</p>
                  <p class="mt-2 text-sm text-content-muted">{{ review.patientName }} · {{ review.createdAt }}</p>
                </div>
                <span class="ui-badge-success">Published</span>
              </div>
            </div>
          } @empty {
            <div class="ui-card ui-card-body py-12 text-center text-content-muted">No published reviews yet.</div>
          }
        }
      </div>
    </div>
  `,
})
export class ReviewsComponent implements OnInit {
  private readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);

  readonly doctorId = computed(() => this.auth.currentUser()?.id ?? 'doc-1');
  readonly activeTab = signal('published');

  readonly reviewTabs = [
    { id: 'published', label: 'Published', icon: 'star' },
    { id: 'pending', label: 'Pending', icon: 'clock' },
  ];

  approved: Review[] = [];
  pending: Review[] = [];

  ngOnInit(): void {
    const reviews = this.mock.reviews.filter((r) => r.doctorId === this.doctorId());
    this.approved = reviews.filter((r) => r.status === 'approved');
    this.pending = reviews.filter((r) => r.status === 'pending');
    if (this.pending.length && !this.approved.length) {
      this.activeTab.set('pending');
    }
  }
}
