import { TestBed } from '@angular/core/testing';
import { TokenStorageService } from './token-storage.service';

describe('TokenStorageService', () => {
  let service: TokenStorageService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(TokenStorageService);
  });

  afterEach(() => localStorage.clear());

  it('stores and retrieves access token', () => {
    service.setAccessToken('access-abc');
    expect(service.getAccessToken()).toBe('access-abc');
  });

  it('stores and retrieves refresh token', () => {
    service.setRefreshToken('refresh-xyz');
    expect(service.getRefreshToken()).toBe('refresh-xyz');
  });

  it('clears both tokens', () => {
    service.setAccessToken('access-abc');
    service.setRefreshToken('refresh-xyz');
    service.clear();
    expect(service.getAccessToken()).toBeNull();
    expect(service.getRefreshToken()).toBeNull();
  });
});
