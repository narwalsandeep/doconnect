import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ToastService } from '../../services/toast.service';
import { TokenStorageService } from '../services/token-storage.service';

export const apiErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  const router = inject(Router);
  const tokenStorage = inject(TokenStorageService);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        return throwError(() => error);
      }

      if (error.status === 401 && !environment.useMockData) {
        tokenStorage.clear();
        toast.error('Session expired. Please sign in again.');
        router.navigate(['/auth/login']);
        return throwError(() => error);
      }

      if (error.status >= 400 && error.status !== 401) {
        const message =
          (error.error as { message?: string } | null)?.message ??
          (error.status >= 500 ? 'Server error — please try again' : 'Request failed');
        toast.error(message);
      }

      return throwError(() => error);
    })
  );
};
