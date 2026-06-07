import { delay, Observable, of } from 'rxjs';
import { environment } from '../../../../environments/environment';

export function asMockRequest<T>(value: T): Observable<T> {
  const stream = of(value);
  return environment.mockApiDelayMs > 0 ? stream.pipe(delay(environment.mockApiDelayMs)) : stream;
}
