import { Observable } from 'rxjs';

export abstract class CatalogDataSource {
  abstract getSpecialities(): Observable<string[]>;
  abstract getCountries(): Observable<string[]>;
  abstract getServiceTypes(): Observable<string[]>;
}
