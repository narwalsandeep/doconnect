import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BlogPost, Notification, Payment, Review } from '../../models';
import { CONTENT_DATA_SOURCE } from '../tokens/data-source.tokens';

@Injectable({ providedIn: 'root' })
export class ContentDataService {
  private readonly source = inject(CONTENT_DATA_SOURCE);

  getReviews(): Observable<Review[]> {
    return this.source.getReviews();
  }

  getBlogs(): Observable<BlogPost[]> {
    return this.source.getBlogs();
  }

  getBlogById(id: string): Observable<BlogPost | null> {
    return this.source.getBlogById(id);
  }

  getPayments(): Observable<Payment[]> {
    return this.source.getPayments();
  }

  getNotifications(): Observable<Notification[]> {
    return this.source.getNotifications();
  }
}
