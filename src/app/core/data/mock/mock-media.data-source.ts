import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Document, Recording } from '../../models';
import { MockDataService } from '../../services/mock-data.service';
import { MediaDataSource } from '../contracts/media.data-source';
import { asMockRequest } from './mock-delay.util';

@Injectable()
export class MockMediaDataSource extends MediaDataSource {
  private readonly mock = inject(MockDataService);

  getDocuments(): Observable<Document[]> {
    return asMockRequest([...this.mock.documents]);
  }

  getDocumentsByBooking(bookingId: string): Observable<Document[]> {
    return asMockRequest(this.mock.documents.filter((d) => d.bookingId === bookingId));
  }

  getRecordings(): Observable<Recording[]> {
    return asMockRequest([...this.mock.recordings]);
  }

  getRecordingByBooking(bookingId: string): Observable<Recording | null> {
    return asMockRequest(this.mock.recordings.find((r) => r.bookingId === bookingId) ?? null);
  }
}
