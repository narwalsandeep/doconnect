import { Component, inject, Input, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { MockDataService } from '../../core/services/mock-data.service';
import { Booking } from '../../core/models';
import { IconComponent } from '../../shared/components/icon/icon.component';

interface ConsultStep {
  id: string;
  label: string;
  path: string;
}

@Component({
  selector: 'app-consultation-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent],
  template: `
    @if (booking) {
      <div class="ui-consult-shell">
        <header class="ui-consult-header">
          <div class="min-w-0">
            <p class="ui-consult-muted text-xs uppercase tracking-wide">Consultation</p>
            <p class="truncate font-semibold">{{ booking.doctorName }} · {{ booking.patientName }}</p>
            <p class="ui-consult-muted text-xs">{{ formatSlot(booking) }}</p>
          </div>

          <nav class="flex flex-wrap items-center gap-2 sm:gap-3" aria-label="Consultation progress">
            @for (step of steps; track step.id; let last = $last) {
              <a
                [routerLink]="['/consultation', bookingId, step.path]"
                routerLinkActive="ui-consult-step-active"
                [routerLinkActiveOptions]="{ exact: true }"
                class="ui-consult-step"
                [class.ui-consult-step-done]="isStepDone(step.path)"
              >
                @if (isStepDone(step.path)) {
                  <app-icon name="check" [size]="14" />
                }
                {{ step.label }}
              </a>
              @if (!last) {
                <span class="ui-consult-step-divider" aria-hidden="true"></span>
              }
            }
          </nav>

          <button type="button" class="ui-consult-muted text-sm hover:text-white" (click)="exit()">
            Exit
          </button>
        </header>

        <router-outlet />
      </div>
    } @else {
      <div class="ui-consult-shell items-center justify-center p-8 text-center">
        <p class="text-lg font-medium">Booking not found</p>
        <button type="button" class="ui-btn-primary mt-4" (click)="exit()">Return to portal</button>
      </div>
    }
  `,
})
export class ConsultationShellComponent implements OnInit {
  @Input({ required: true }) bookingId!: string;

  private readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  booking?: Booking;

  readonly steps: ConsultStep[] = [
    { id: 'lobby', label: 'Waiting Room', path: 'lobby' },
    { id: 'room', label: 'Live Session', path: 'room' },
    { id: 'complete', label: 'Summary', path: 'complete' },
  ];

  ngOnInit(): void {
    this.booking = this.mock.getBookingById(this.bookingId);
  }

  formatSlot(booking: Booking): string {
    const date = new Date(`${booking.date}T${booking.time}`).toLocaleDateString('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
    return `${date} · ${booking.time} – ${booking.endTime}`;
  }

  isStepDone(path: string): boolean {
    const order = this.steps.map((s) => s.path);
    const current = this.router.url.split('/').pop() ?? 'lobby';
    return order.indexOf(path) < order.indexOf(current);
  }

  exit(): void {
    this.router.navigate([this.auth.portalRoute()]);
  }
}
