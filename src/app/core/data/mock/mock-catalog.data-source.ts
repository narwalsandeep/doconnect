import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MockDataService } from '../../services/mock-data.service';
import { CatalogDataSource } from '../contracts/catalog.data-source';
import { asMockRequest } from './mock-delay.util';

@Injectable()
export class MockCatalogDataSource extends CatalogDataSource {
  private readonly mock = inject(MockDataService);

  getSpecialities(): Observable<string[]> {
    return asMockRequest([...this.mock.specialities]);
  }

  getCountries(): Observable<string[]> {
    return asMockRequest([...this.mock.countries]);
  }

  getServiceTypes(): Observable<string[]> {
    return asMockRequest([...this.mock.serviceTypes]);
  }
}
