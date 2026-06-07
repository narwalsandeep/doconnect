import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../../api/config/api.endpoints';
import { ApiClientService } from '../../api/client/api-client.service';
import { isString } from '../../api/utils/json-guard.util';
import { CatalogDataSource } from '../contracts/catalog.data-source';

@Injectable()
export class HttpCatalogDataSource extends CatalogDataSource {
  private readonly api = inject(ApiClientService);

  getSpecialities(): Observable<string[]> {
    return this.api.getList(API_ENDPOINTS.catalog.specialities, isString);
  }

  getCountries(): Observable<string[]> {
    return this.api.getList(API_ENDPOINTS.catalog.countries, isString);
  }

  getServiceTypes(): Observable<string[]> {
    return this.api.getList(API_ENDPOINTS.catalog.serviceTypes, isString);
  }
}
