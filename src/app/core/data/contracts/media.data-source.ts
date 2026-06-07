import { Observable } from 'rxjs';
import { Document, Recording } from '../../models';

export abstract class MediaDataSource {
  abstract getDocuments(): Observable<Document[]>;
  abstract getDocumentsByBooking(bookingId: string): Observable<Document[]>;
  abstract getRecordings(): Observable<Recording[]>;
  abstract getRecordingByBooking(bookingId: string): Observable<Recording | null>;
}
