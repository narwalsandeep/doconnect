import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Document, Recording } from '../../models';
import { MEDIA_DATA_SOURCE } from '../tokens/data-source.tokens';

@Injectable({ providedIn: 'root' })
export class MediaDataService {
  private readonly source = inject(MEDIA_DATA_SOURCE);

  getDocuments(): Observable<Document[]> {
    return this.source.getDocuments();
  }

  getDocumentsByBooking(bookingId: string): Observable<Document[]> {
    return this.source.getDocumentsByBooking(bookingId);
  }

  getRecordings(): Observable<Recording[]> {
    return this.source.getRecordings();
  }

  getRecordingByBooking(bookingId: string): Observable<Recording | null> {
    return this.source.getRecordingByBooking(bookingId);
  }
}
