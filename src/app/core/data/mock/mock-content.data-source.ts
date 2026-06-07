import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BlogPost, Notification, Payment, Review } from '../../models';
import { MockDataService } from '../../services/mock-data.service';
import { ContentDataSource } from '../contracts/content.data-source';
import { asMockRequest } from './mock-delay.util';

@Injectable()
export class MockContentDataSource extends ContentDataSource {
  private readonly mock = inject(MockDataService);

  getReviews(): Observable<Review[]> {
    return asMockRequest([...this.mock.reviews]);
  }

  getBlogs(): Observable<BlogPost[]> {
    return asMockRequest([...this.mock.blogs]);
  }

  getBlogById(id: string): Observable<BlogPost | null> {
    return asMockRequest(this.mock.getBlogById(id) ?? null);
  }

  getPayments(): Observable<Payment[]> {
    return asMockRequest([...this.mock.payments]);
  }

  getNotifications(): Observable<Notification[]> {
    return asMockRequest([...this.mock.notifications]);
  }
}
