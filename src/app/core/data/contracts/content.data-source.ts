import { Observable } from 'rxjs';
import { BlogPost, Notification, Payment, Review } from '../../models';

export abstract class ContentDataSource {
  abstract getReviews(): Observable<Review[]>;
  abstract getBlogs(): Observable<BlogPost[]>;
  abstract getBlogById(id: string): Observable<BlogPost | null>;
  abstract getPayments(): Observable<Payment[]>;
  abstract getNotifications(): Observable<Notification[]>;
}
