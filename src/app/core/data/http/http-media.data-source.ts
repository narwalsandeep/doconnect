import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { API_ENDPOINTS } from '../../api/config/api.endpoints';
import { ApiClientService } from '../../api/client/api-client.service';
import { isDocument, isRecording } from '../../api/utils/model-guards.util';
import { Document, Recording } from '../../models';
import { MediaDataSource } from '../contracts/media.data-source';

@Injectable()
export class HttpMediaDataSource extends MediaDataSource {
  private readonly api = inject(ApiClientService);

  getDocuments(): Observable<Document[]> {
    return this.api.getList(API_ENDPOINTS.documents.list, isDocument);
  }

  getDocumentsByBooking(bookingId: string): Observable<Document[]> {
    return this.api.getList(API_ENDPOINTS.documents.byBooking(bookingId), isDocument);
  }

  getRecordings(): Observable<Recording[]> {
    return this.api.getList(API_ENDPOINTS.recordings.list, isRecording);
  }

  getRecordingByBooking(bookingId: string): Observable<Recording | null> {
    return this.api
      .getList(API_ENDPOINTS.recordings.list, isRecording, { params: { bookingId } })
      .pipe(map((items) => items[0] ?? null));
  }
}
