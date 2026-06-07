import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CATALOG_DATA_SOURCE } from '../tokens/data-source.tokens';

@Injectable({ providedIn: 'root' })
export class CatalogDataService {
  private readonly source = inject(CATALOG_DATA_SOURCE);

  getSpecialities(): Observable<string[]> {
    return this.source.getSpecialities();
  }

  getCountries(): Observable<string[]> {
    return this.source.getCountries();
  }

  getServiceTypes(): Observable<string[]> {
    return this.source.getServiceTypes();
  }
}
