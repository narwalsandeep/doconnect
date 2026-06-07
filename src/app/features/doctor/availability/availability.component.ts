import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormArray, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import {
  AvailabilityDaySchedule,
  DoctorAvailability,
  TimeSlot,
} from '../../../core/models';
import { groupSlotsByDate, generateAvailableSlots } from '../../../core/utils/availability.util';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { TabsComponent } from '../../../shared/components/tabs/tabs.component';
import { SwitchComponent } from '../../../shared/components/switch/switch.component';
import { SelectComponent, SelectOption } from '../../../shared/components/select/select.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';

interface CalendarCell {
  key: string;
  day: number;
  blocked: boolean;
  date: string;
  empty: boolean;
}

@Component({
  selector: 'app-availability',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    PageHeaderComponent,
    TabsComponent,
    SwitchComponent,
    SelectComponent,
    IconComponent,
  ],
  template: `
    <div class="ui-portal-page">
      <app-page-header>
        <button type="button" class="ui-btn-primary" (click)="save()">Save Changes</button>
      </app-page-header>

      <app-tabs [tabs]="availabilityTabs" [active]="activeTab()" (tabChange)="activeTab.set($event)" />

      @if (activeTab() === 'schedule') {
        <div class="ui-card">
          <div class="border-b border-border px-5 py-4">
            <h2 class="ui-section-title">Weekly Schedule</h2>
            <p class="text-sm text-content-muted">
              Add multiple time windows per day for split shifts. Slots are generated in
              {{ slotDuration() }}-minute intervals.
            </p>
          </div>
          <div class="divide-y divide-border" [formGroup]="scheduleForm">
            <div formArrayName="days">
              @for (dayCtrl of days.controls; track $index; let i = $index) {
                <div class="px-5 py-4" [formGroupName]="i">
                  <div class="flex flex-wrap items-start gap-4">
                    <div class="flex w-40 shrink-0 items-center justify-between gap-3 pt-2">
                      <span class="font-medium text-content">{{ dayNames[i] }}</span>
                      <app-switch formControlName="enabled" />
                    </div>

                    @if (dayCtrl.get('enabled')?.value) {
                      <div class="min-w-0 flex-1 space-y-2">
                        <div formArrayName="windows">
                          @for (windowCtrl of getWindows(i).controls; track $index; let wi = $index) {
                            <div class="flex flex-wrap items-center gap-2" [formGroupName]="wi">
                              <input type="time" class="ui-input w-auto" formControlName="start" />
                              <span class="text-content-muted">to</span>
                              <input type="time" class="ui-input w-auto" formControlName="end" />
                              @if (getWindows(i).length > 1) {
                                <button
                                  type="button"
                                  class="ui-btn-icon"
                                  title="Remove window"
                                  (click)="removeWindow(i, wi)"
                                >
                                  <app-icon name="x" [size]="16" />
                                </button>
                              }
                            </div>
                          }
                        </div>
                        <button type="button" class="ui-btn-muted ui-btn-control text-sm" (click)="addWindow(i)">
                          <app-icon name="plus" [size]="14" /> Add window
                        </button>
                      </div>
                      <span class="ui-badge-success shrink-0">Available</span>
                    } @else {
                      <span class="ui-badge-neutral">Unavailable</span>
                    }
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      }

      @if (activeTab() === 'blocked') {
        <div class="ui-card ui-card-body max-w-lg">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="ui-section-title">Blocked Dates</h2>
              <p class="mt-1 text-sm text-content-muted">{{ calendarLabel() }} — click a date to block or unblock</p>
            </div>
            <div class="flex gap-2">
              <button type="button" class="ui-btn-muted ui-btn-control" (click)="shiftCalendar(-1)">
                <app-icon name="chevron-left" [size]="16" />
              </button>
              <button type="button" class="ui-btn-muted ui-btn-control" (click)="shiftCalendar(1)">
                <app-icon name="chevron-right" [size]="16" />
              </button>
            </div>
          </div>
          <div class="mt-4 grid grid-cols-7 gap-1 text-center text-xs">
            @for (label of weekDays; track label) {
              <div class="py-1 font-medium text-content-muted">{{ label }}</div>
            }
            @for (cell of calendar(); track cell.key) {
              @if (cell.empty) {
                <div class="py-2"></div>
              } @else {
                <button
                  type="button"
                  class="rounded-button py-2 text-sm transition-colors"
                  [class]="cell.blocked ? 'bg-danger/10 text-danger font-semibold' : 'hover:bg-surface-tertiary'"
                  (click)="toggleBlock(cell)"
                >
                  {{ cell.day }}
                </button>
              }
            }
          </div>
          <div class="mt-4 space-y-2">
            <p class="text-xs font-medium text-content-muted">All blocked dates:</p>
            @for (date of blockedDates(); track date) {
              <div class="flex items-center justify-between rounded-button bg-danger/5 px-3 py-2 text-sm">
                <span>{{ formatBlockedDate(date) }}</span>
                <button type="button" class="text-danger hover:underline" (click)="unblock(date)">Remove</button>
              </div>
            } @empty {
              <p class="text-sm text-content-muted">No blocked dates.</p>
            }
          </div>
        </div>
      }

      @if (activeTab() === 'rules') {
        <form class="ui-card ui-card-body max-w-lg space-y-4" [formGroup]="rulesForm">
          <h2 class="ui-section-title">Booking Rules</h2>
          <p class="text-sm text-content-muted">
            These rules filter which generated slots patients can book.
          </p>
          <app-select label="Minimum Notice (hours)" formControlName="minNotice" [options]="minNoticeOptions" />
          <div>
            <label class="ui-label">Max Bookings Per Day</label>
            <input type="number" class="ui-input" formControlName="maxPerDay" min="1" max="20" />
          </div>
          <button type="button" class="ui-btn-primary" (click)="save()">Save Rules</button>
        </form>
      }

      @if (activeTab() === 'preview') {
        <div class="ui-card">
          <div class="border-b border-border px-5 py-4">
            <h2 class="ui-section-title">Slot Preview</h2>
            <p class="text-sm text-content-muted">
              Generated from your weekly hours, blocked dates, and booking rules. Booked and short-notice slots
              appear as unavailable.
            </p>
          </div>
          <div class="divide-y divide-border">
            @for (entry of previewDays(); track entry.date) {
              <div class="px-5 py-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p class="font-medium text-content">{{ entry.label }}</p>
                    <p class="text-sm text-content-muted">
                      {{ entry.availableCount }} of {{ entry.totalCount }} slots bookable
                    </p>
                  </div>
                  @if (entry.availableCount > 0) {
                    <span class="ui-badge-success">Open</span>
                  } @else {
                    <span class="ui-badge-neutral">Full / closed</span>
                  }
                </div>
                <div class="mt-3 flex flex-wrap gap-1.5">
                  @for (slot of entry.slots; track slot.time) {
                    <span
                      class="rounded-button px-2 py-1 text-xs font-medium"
                      [class]="slot.available ? 'bg-brand-50 text-brand-700' : 'bg-surface-secondary text-content-muted line-through'"
                    >
                      {{ slot.time }}
                    </span>
                  }
                </div>
              </div>
            } @empty {
              <div class="px-5 py-8 text-center text-sm text-content-muted">
                No slots in the next 14 days. Enable weekly hours or unblock dates to open availability.
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class AvailabilityComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);

  readonly activeTab = signal('schedule');
  readonly weekDays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  readonly dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  readonly availabilityTabs = [
    { id: 'schedule', label: 'Weekly Hours', icon: 'calendar' },
    { id: 'blocked', label: 'Blocked Dates', icon: 'calendar-days' },
    { id: 'rules', label: 'Booking Rules', icon: 'settings' },
    { id: 'preview', label: 'Slot Preview', icon: 'clock' },
  ];

  readonly minNoticeOptions: SelectOption[] = [
    { value: '24', label: '24 hours' },
    { value: '48', label: '48 hours' },
    { value: '72', label: '72 hours' },
  ];

  readonly scheduleForm = this.fb.group({
    days: this.fb.array<FormGroup>([]),
  });

  readonly rulesForm = this.fb.group({
    minNotice: ['48'],
    maxPerDay: [8],
  });

  readonly blockedDates = signal<string[]>([]);
  readonly calendarMonth = signal(new Date());
  readonly slotDuration = signal(30);
  readonly previewSlots = signal<TimeSlot[]>([]);

  readonly calendar = computed(() => this.buildCalendar(this.calendarMonth(), this.blockedDates()));
  readonly calendarLabel = computed(() =>
    this.calendarMonth().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
  );

  readonly previewDays = computed(() => {
    const grouped = groupSlotsByDate(this.previewSlots());
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return [...grouped.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(0, 14)
      .map(([date, slots]) => ({
        date,
        label: new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', {
          weekday: 'long',
          day: 'numeric',
          month: 'short',
        }),
        slots,
        totalCount: slots.length,
        availableCount: slots.filter((s) => s.available).length,
      }));
  });

  private doctorId = 'doc-1';

  ngOnInit(): void {
    this.doctorId = this.auth.currentUser()?.id ?? 'doc-1';
    this.loadAvailability();

    this.route.queryParams.subscribe((params) => {
      const tab = params['tab'];
      if (tab && this.availabilityTabs.some((t) => t.id === tab)) {
        this.activeTab.set(tab);
      }
    });

    this.scheduleForm.valueChanges.subscribe(() => this.refreshPreview());
    this.rulesForm.valueChanges.subscribe(() => this.refreshPreview());
  }

  get days(): FormArray {
    return this.scheduleForm.get('days') as FormArray;
  }

  getWindows(dayIndex: number): FormArray {
    return this.days.at(dayIndex).get('windows') as FormArray;
  }

  addWindow(dayIndex: number): void {
    this.getWindows(dayIndex).push(this.createWindowGroup('14:00', '17:00'));
    this.refreshPreview();
  }

  removeWindow(dayIndex: number, windowIndex: number): void {
    this.getWindows(dayIndex).removeAt(windowIndex);
    this.refreshPreview();
  }

  save(): void {
    const availability = this.buildAvailabilityFromForms();
    this.mock.saveDoctorAvailability(availability);
    this.blockedDates.set([...availability.blockedDates]);
    this.refreshPreview();
    this.toast.success('Availability updated successfully.');
  }

  toggleBlock(cell: CalendarCell): void {
    if (cell.empty) return;

    const next = cell.blocked
      ? this.blockedDates().filter((d) => d !== cell.date)
      : [...this.blockedDates(), cell.date].sort();

    this.blockedDates.set(next);
    this.refreshPreview();
  }

  unblock(date: string): void {
    this.blockedDates.set(this.blockedDates().filter((d) => d !== date));
    this.refreshPreview();
  }

  shiftCalendar(offset: number): void {
    const next = new Date(this.calendarMonth());
    next.setMonth(next.getMonth() + offset);
    this.calendarMonth.set(next);
  }

  formatBlockedDate(date: string): string {
    return new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  private loadAvailability(): void {
    const availability = this.mock.getDoctorAvailability(this.doctorId);
    this.populateForms(availability);
    this.blockedDates.set([...availability.blockedDates]);
    this.slotDuration.set(availability.rules.slotDurationMinutes);
    this.refreshPreview();
  }

  private populateForms(availability: DoctorAvailability): void {
    this.days.clear();
    for (const day of availability.weeklySchedule) {
      this.days.push(this.createDayGroup(day));
    }

    this.rulesForm.patchValue(
      {
        minNotice: String(availability.rules.minNoticeHours),
        maxPerDay: availability.rules.maxBookingsPerDay,
      },
      { emitEvent: false },
    );
  }

  private buildAvailabilityFromForms(): DoctorAvailability {
    const weeklySchedule = this.days.controls.map((dayCtrl) => {
      const enabled = dayCtrl.get('enabled')?.value ?? false;
      const windows = (dayCtrl.get('windows') as FormArray).controls.map((windowCtrl) => ({
        start: windowCtrl.get('start')?.value ?? '09:00',
        end: windowCtrl.get('end')?.value ?? '17:00',
      }));

      return { enabled, windows };
    });

    return {
      doctorId: this.doctorId,
      weeklySchedule,
      blockedDates: [...this.blockedDates()].sort(),
      rules: {
        minNoticeHours: Number(this.rulesForm.value.minNotice ?? 48),
        maxBookingsPerDay: Number(this.rulesForm.value.maxPerDay ?? 8),
        slotDurationMinutes: this.slotDuration(),
      },
    };
  }

  private refreshPreview(): void {
    const draft = this.buildAvailabilityFromForms();
    this.previewSlots.set(generateAvailableSlots(draft, this.mock.bookings, { days: 14 }));
  }

  private createDayGroup(day: AvailabilityDaySchedule) {
    return this.fb.group({
      enabled: [day.enabled],
      windows: this.fb.array(day.windows.map((window) => this.createWindowGroup(window.start, window.end))),
    });
  }

  private createWindowGroup(start: string, end: string) {
    return this.fb.group({ start: [start], end: [end] });
  }

  private buildCalendar(month: Date, blocked: string[]): CalendarCell[] {
    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const blockedSet = new Set(blocked);
    const firstDay = new Date(year, monthIndex, 1);
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
    const cells: CalendarCell[] = [];

    for (let i = 0; i < startOffset; i++) {
      cells.push({ key: `empty-${i}`, day: 0, blocked: false, date: '', empty: true });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      cells.push({ key: date, day, blocked: blockedSet.has(date), date, empty: false });
    }

    return cells;
  }
}
