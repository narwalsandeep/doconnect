import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { SwitchComponent } from './switch.component';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, SwitchComponent],
  template: `<app-switch [formControl]="control" />`,
})
class HostComponent {
  readonly control = new FormControl(false);
}

describe('SwitchComponent', () => {
  let hostFixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();

    hostFixture = TestBed.createComponent(HostComponent);
    host = hostFixture.componentInstance;
    hostFixture.detectChanges();
  });

  it('renders and toggles via click', () => {
    const button: HTMLButtonElement = hostFixture.nativeElement.querySelector('button');
    expect(button.getAttribute('aria-checked')).toBe('false');

    button.click();
    hostFixture.detectChanges();

    expect(button.getAttribute('aria-checked')).toBe('true');
    expect(host.control.value).toBe(true);
  });

  it('reflects programmatic form value', () => {
    host.control.setValue(true);
    hostFixture.detectChanges();

    const button: HTMLButtonElement = hostFixture.nativeElement.querySelector('button');
    expect(button.getAttribute('aria-checked')).toBe('true');
  });
});
