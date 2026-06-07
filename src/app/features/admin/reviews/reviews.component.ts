import { Component, inject } from '@angular/core';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { Review } from '../../../core/models';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { TableFilterDef } from '../../../shared/components/table-toolbar/table-toolbar.component';
import { TableSectionComponent } from '../../../shared/components/table-section/table-section.component';
import { allFilterOption, applyTableFilters, createFilterValues } from '../../../shared/components/table-toolbar/table-filter.util';

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [StarRatingComponent, ModalComponent, TableSectionComponent],
  template: `
    <div class="ui-portal-page">
      <app-table-section
        [wrapTable]="false"
        searchPlaceholder="Search reviews..."
        [filters]="filters"
        [(search)]="searchTerm"
        [filterValues]="filterValues"
        (filterValuesChange)="filterValues = $event"
      />

      <div class="mt-4 space-y-4">
        @for (review of filteredReviews; track review.id) {
          <div class="ui-card ui-card-body">
            <div class="flex items-start justify-between gap-4">
              <div class="flex-1">
                <div class="flex items-center gap-3">
                  <app-star-rating [rating]="review.rating" [showValue]="false" />
                  <span [class]="statusBadge(review.status)">{{ review.status }}</span>
                </div>
                <p class="mt-3 text-content-secondary">{{ review.comment }}</p>
                <div class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-content-muted">
                  <span>Patient: <strong class="text-content">{{ review.patientName }}</strong></span>
                  <span>Doctor: <strong class="text-content">{{ review.doctorName }}</strong></span>
                  <span>{{ review.createdAt }}</span>
                </div>
              </div>
              @if (review.status === 'pending') {
                <div class="flex shrink-0 gap-2">
                  <button type="button" class="ui-btn-danger px-3 py-1.5 text-sm" (click)="openReject(review)">
                    Reject
                  </button>
                  <button type="button" class="ui-btn-primary px-3 py-1.5 text-sm" (click)="approve(review)">
                    Approve
                  </button>
                </div>
              }
            </div>
          </div>
        } @empty {
          <div class="ui-card ui-card-body text-center text-content-muted">No reviews in this category.</div>
        }
      </div>

      <app-modal
        title="Reject Review"
        [open]="rejectModalOpen"
        confirmLabel="Reject Review"
        (close)="rejectModalOpen = false"
        (confirm)="confirmReject()"
      >
        <p class="text-sm text-content-secondary">
          This review from <strong>{{ selectedReview?.patientName }}</strong> will be permanently rejected and will not
          appear on the doctor's profile.
        </p>
      </app-modal>
    </div>
  `,
})
export class ReviewsComponent {
  private readonly mock = inject(MockDataService);
  private readonly toast = inject(ToastService);

  reviews: Review[] = this.mock.reviews.map((r) => ({ ...r }));
  searchTerm = '';
  rejectModalOpen = false;
  selectedReview: Review | null = null;

  readonly filters: TableFilterDef[] = [
    {
      key: 'status',
      label: 'Status',
      placeholder: 'All statuses',
      field: 'status',
      options: [
        allFilterOption('All statuses'),
        { value: 'pending', label: 'Pending' },
        { value: 'approved', label: 'Approved' },
        { value: 'rejected', label: 'Rejected' },
      ],
    },
    {
      key: 'rating',
      label: 'Rating',
      placeholder: 'All ratings',
      field: '_ratingTier',
      options: [
        allFilterOption('All ratings'),
        { value: '5', label: '5 stars' },
        { value: '4', label: '4 stars' },
        { value: '3', label: '3 stars & below' },
      ],
    },
  ];

  filterValues: Record<string, string> = {
    ...createFilterValues(this.filters),
    status: 'pending',
  };

  get filteredReviews(): Review[] {
    const rows = this.reviews.map((r) => ({
      id: r.id,
      status: r.status,
      _ratingTier: r.rating >= 5 ? '5' : r.rating === 4 ? '4' : '3',
      text: `${r.patientName} ${r.doctorName} ${r.comment}`,
    }));
    const matched = applyTableFilters(rows, this.searchTerm, this.filterValues, this.filters);
    const ids = new Set(matched.map((r) => r['id']));
    return this.reviews.filter((r) => ids.has(r.id));
  }

  approve(review: Review): void {
    review.status = 'approved';
    this.toast.success(`Review by ${review.patientName} approved`);
  }

  openReject(review: Review): void {
    this.selectedReview = review;
    this.rejectModalOpen = true;
  }

  confirmReject(): void {
    if (!this.selectedReview) return;
    this.selectedReview.status = 'rejected';
    this.toast.error(`Review by ${this.selectedReview.patientName} rejected`);
    this.rejectModalOpen = false;
    this.selectedReview = null;
  }

  statusBadge(status: string): string {
    const map: Record<string, string> = {
      pending: 'ui-badge-warning',
      approved: 'ui-badge-success',
      rejected: 'ui-badge-danger',
    };
    return `ui-badge ${map[status] ?? 'ui-badge-neutral'}`;
  }
}
