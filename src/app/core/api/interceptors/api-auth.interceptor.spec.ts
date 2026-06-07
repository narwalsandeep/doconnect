import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TokenStorageService } from '../services/token-storage.service';
import { apiAuthInterceptor } from './api-auth.interceptor';

describe('apiAuthInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let tokenStorage: TokenStorageService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiAuthInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    tokenStorage = TestBed.inject(TokenStorageService);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('attaches bearer token when present', () => {
    tokenStorage.setAccessToken('test-jwt');

    http.get('/api/v1/doctors').subscribe();

    const req = httpMock.expectOne('/api/v1/doctors');
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-jwt');
    req.flush({});
  });

  it('does not override existing Authorization header', () => {
    tokenStorage.setAccessToken('stored-jwt');

    http.get('/api/v1/doctors', { headers: { Authorization: 'Bearer custom' } }).subscribe();

    const req = httpMock.expectOne('/api/v1/doctors');
    expect(req.request.headers.get('Authorization')).toBe('Bearer custom');
    req.flush({});
  });

  it('passes through when no token is stored', () => {
    http.get('/api/v1/doctors').subscribe();

    const req = httpMock.expectOne('/api/v1/doctors');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });
});
