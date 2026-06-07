import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { createDoctor } from '../../../../testing/factories';
import { API_CONFIG } from '../config/api.config';
import { isDoctor } from '../utils/model-guards.util';
import { ApiClientService } from './api-client.service';

describe('ApiClientService', () => {
  let service: ApiClientService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApiClientService,
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: API_CONFIG,
          useValue: { baseUrl: '/api/v1', timeoutMs: 5000, useEnvelope: true },
        },
      ],
    });
    service = TestBed.inject(ApiClientService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('builds URLs from base and path', () => {
    expect(service.buildUrl('/doctors')).toBe('/api/v1/doctors');
    expect(service.buildUrl('doctors')).toBe('/api/v1/doctors');
  });

  it('GET unwraps envelope data', () => {
    const doctor = createDoctor();
    let result: unknown;

    service.get('/doctors/doc-1', isDoctor).subscribe((value) => (result = value));

    const req = httpMock.expectOne('/api/v1/doctors/doc-1');
    expect(req.request.method).toBe('GET');
    req.flush({ data: doctor });

    expect(result).toEqual(doctor);
  });

  it('GET list unwraps envelope array', () => {
    const doctors = [createDoctor()];
    let result: unknown;

    service.getList('/doctors', isDoctor).subscribe((value) => (result = value));

    httpMock.expectOne('/api/v1/doctors').flush({ data: doctors });
    expect(result).toEqual(doctors);
  });

  it('POST sends body and unwraps response', () => {
    const doctor = createDoctor();
    let result: unknown;

    service.post('/doctors', { name: 'New' }, isDoctor).subscribe((value) => (result = value));

    const req = httpMock.expectOne('/api/v1/doctors');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'New' });
    req.flush({ data: doctor });

    expect(result).toEqual(doctor);
  });

  it('DELETE completes without body', () => {
    let completed = false;
    service.delete('/doctors/doc-1').subscribe(() => (completed = true));

    const req = httpMock.expectOne('/api/v1/doctors/doc-1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
    expect(completed).toBe(true);
  });

  it('maps HTTP errors to ApiError', () => {
    let message = '';
    service.get('/doctors/missing', isDoctor).subscribe({
      error: (err: { message: string }) => (message = err.message),
    });

    httpMock.expectOne('/api/v1/doctors/missing').flush(
      { message: 'Doctor not found' },
      { status: 404, statusText: 'Not Found' }
    );

    expect(message).toBe('Doctor not found');
  });

  it('supports rawBody without envelope', () => {
    const doctor = createDoctor();
    let result: unknown;

    service.get('/doctors/doc-1', isDoctor, { rawBody: true }).subscribe((value) => (result = value));

    httpMock.expectOne('/api/v1/doctors/doc-1').flush(doctor);
    expect(result).toEqual(doctor);
  });
});
