import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { ToastService } from '../../services/toast.service';
import { TokenStorageService } from '../services/token-storage.service';
import { apiErrorInterceptor } from './api-error.interceptor';

describe('apiErrorInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let toast: jasmine.SpyObj<ToastService>;
  let router: jasmine.SpyObj<Router>;
  let tokenStorage: TokenStorageService;

  beforeEach(() => {
    localStorage.clear();
    toast = jasmine.createSpyObj('ToastService', ['error']);
    router = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
        { provide: ToastService, useValue: toast },
        { provide: Router, useValue: router },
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

  it('shows toast for 400 errors', () => {
    http.get('/api/v1/doctors').subscribe({ error: () => undefined });

    httpMock
      .expectOne('/api/v1/doctors')
      .flush({ message: 'Bad request' }, { status: 400, statusText: 'Bad Request' });

    expect(toast.error).toHaveBeenCalledWith('Bad request');
  });

  it('shows generic message for 500 errors', () => {
    http.get('/api/v1/doctors').subscribe({ error: () => undefined });

    httpMock.expectOne('/api/v1/doctors').flush({}, { status: 500, statusText: 'Error' });

    expect(toast.error).toHaveBeenCalledWith('Server error — please try again');
  });

  it('clears session and redirects on 401 when not in mock mode', () => {
    const original = environment.useMockData;
    environment.useMockData = false;

    tokenStorage.setAccessToken('expired');

    http.get('/api/v1/me').subscribe({ error: () => undefined });

    httpMock.expectOne('/api/v1/me').flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(tokenStorage.getAccessToken()).toBeNull();
    expect(toast.error).toHaveBeenCalledWith('Session expired. Please sign in again.');
    expect(router.navigate).toHaveBeenCalledWith(['/auth/login']);

    environment.useMockData = original;
  });
});
