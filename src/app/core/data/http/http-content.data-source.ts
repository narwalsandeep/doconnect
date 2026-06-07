import { inject, Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { API_ENDPOINTS } from '../../api/config/api.endpoints';
import { ApiClientService } from '../../api/client/api-client.service';
import { ApiError } from '../../api/models/api-error.model';
import { isBlogPost, isNotification, isPayment, isReview } from '../../api/utils/model-guards.util';
import { BlogPost, Notification, Payment, Review } from '../../models';
import { ContentDataSource } from '../contracts/content.data-source';

@Injectable()
export class HttpContentDataSource extends ContentDataSource {
  private readonly api = inject(ApiClientService);

  getReviews(): Observable<Review[]> {
    return this.api.getList(API_ENDPOINTS.reviews.list, isReview);
  }

  getBlogs(): Observable<BlogPost[]> {
    return this.api.getList(API_ENDPOINTS.blogs.list, isBlogPost);
  }

  getBlogById(id: string): Observable<BlogPost | null> {
    return this.api.get(API_ENDPOINTS.blogs.byId(id), isBlogPost).pipe(
      catchError((error) => (error instanceof ApiError && error.isNotFound ? of(null) : throwError(() => error)))
    );
  }

  getPayments(): Observable<Payment[]> {
    return this.api.getList(API_ENDPOINTS.payments.list, isPayment);
  }

  getNotifications(): Observable<Notification[]> {
    return this.api.getList(API_ENDPOINTS.notifications.list, isNotification);
  }
}
