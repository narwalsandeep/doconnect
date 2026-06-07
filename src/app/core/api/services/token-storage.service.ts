import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  private readonly accessKey = 'doconnect-access-token';
  private readonly refreshKey = 'doconnect-refresh-token';

  getAccessToken(): string | null {
    return localStorage.getItem(this.accessKey);
  }

  setAccessToken(token: string): void {
    localStorage.setItem(this.accessKey, token);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.refreshKey);
  }

  setRefreshToken(token: string): void {
    localStorage.setItem(this.refreshKey, token);
  }

  clear(): void {
    localStorage.removeItem(this.accessKey);
    localStorage.removeItem(this.refreshKey);
  }
}
