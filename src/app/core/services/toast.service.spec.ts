import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ToastService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('adds a toast message with type', () => {
    service.show('Hello', 'success');
    expect(service.messages().length).toBe(1);
    expect(service.messages()[0].message).toBe('Hello');
    expect(service.messages()[0].type).toBe('success');
  });

  it('exposes convenience methods', () => {
    service.success('Saved');
    service.error('Failed');
    service.info('Note');
    expect(service.messages().map((m) => m.type)).toEqual(['success', 'error', 'info']);
  });

  it('auto-dismisses after timeout', fakeAsync(() => {
    service.show('Temporary');
    expect(service.messages().length).toBe(1);
    tick(4000);
    expect(service.messages().length).toBe(0);
  }));

  it('dismisses a toast by id', () => {
    service.show('One');
    service.show('Two');
    const firstId = service.messages()[0].id;
    service.dismiss(firstId);
    expect(service.messages().length).toBe(1);
    expect(service.messages()[0].message).toBe('Two');
  });
});
