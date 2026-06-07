import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Doctor } from '../../../core/models';
import { DoctorDataService } from '../../../core/data/services/doctor-data.service';
import { CatalogDataService } from '../../../core/data/services/catalog-data.service';
import { DoctorCardComponent } from '../../../shared/components/public/doctor-card/doctor-card.component';
import { DoctorSearchPanelComponent } from '../../../shared/components/public/doctor-search-panel/doctor-search-panel.component';
import { SelectOption } from '../../../shared/components/select/select.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { AiDoctorMatcherComponent } from '../../../shared/components/ai/ai-doctor-matcher/ai-doctor-matcher.component';
import { AiDoctorMatch } from '../../../core/models/ai.models';
import { getMatchReason, sortDoctorsByMatches } from '../../../core/utils/ai-doctor-match.util';
import {
  DoctorSearchFilters,
  EMPTY_DOCTOR_FILTERS,
  filterDoctors,
  formatNextSlot,
} from '../../../shared/utils/doctor-search.util';
import { CalendarDataService } from '../../../core/data/services/calendar-data.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-find-doctors',
  standalone: true,
  imports: [DoctorSearchPanelComponent, DoctorCardComponent, IconComponent, AiDoctorMatcherComponent],
  template: `
    <div class="ui-search-page">
      <div class="ui-public-container ui-search-page-inner">
        <header class="ui-search-page-header">
          <div>
            <h1 class="ui-search-page-title">Find doctors</h1>
            <p class="ui-search-page-subtitle">
              {{ filtered().length }} verified specialists · filter by name, speciality, service, and location
            </p>
          </div>
        </header>

        <div class="ui-search-tools">
          <app-ai-doctor-matcher
            [doctors]="allDoctors()"
            [specialities]="catalogSpecialities()"
            [countries]="catalogCountries()"
            [serviceTypes]="catalogServiceTypes()"
            (filtersApplied)="onAiFilters($event)"
            (matchesReady)="onAiMatches($event)"
          />

          <app-doctor-search-panel
            [compact]="true"
            [showHeader]="false"
            [elevated]="false"
            [liveSearch]="false"
            [filters]="filters"
            [resultCount]="null"
            [specialityOptions]="specialityOptions"
            [countryOptions]="countryOptions"
            [serviceTypeOptions]="serviceTypeOptions"
            (filtersChange)="onFiltersChange($event)"
            (search)="onFiltersChange($event)"
            (clear)="resetFilters()"
          />
        </div>

        <div class="ui-search-page-results">
          @if (filtered().length) {
            <div class="ui-search-page-grid">
              @for (doc of filtered(); track doc.id) {
                <app-doctor-card
                  layout="row"
                  [doctor]="doc"
                  [nextSlot]="nextSlot(doc.id)"
                  [matchReason]="doctorMatchReason(doc.id)"
                />
              }
            </div>
          } @else {
            <div class="ui-search-page-empty">
              <app-icon name="search" [size]="40" className="mx-auto text-content-muted" />
              <p class="mt-4 text-xl font-semibold text-content">No doctors match your search</p>
              <p class="mt-2 text-sm text-content-muted">Try broader terms like "oncologist UK" or "breast cancer second opinion"</p>
              <button type="button" class="ui-btn-primary mt-8" (click)="resetFilters()">Show all doctors</button>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class FindDoctorsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly doctorData = inject(DoctorDataService);
  private readonly catalogData = inject(CatalogDataService);
  private readonly calendarData = inject(CalendarDataService);

  readonly allDoctors = signal<Doctor[]>([]);
  readonly catalogSpecialities = signal<string[]>([]);
  readonly catalogCountries = signal<string[]>([]);
  readonly catalogServiceTypes = signal<string[]>([]);

  filters: DoctorSearchFilters = { ...EMPTY_DOCTOR_FILTERS };
  readonly filtered = signal<Doctor[]>([]);
  readonly aiMatches = signal<AiDoctorMatch[]>([]);

  specialityOptions: SelectOption[] = [{ value: '', label: 'All specialities' }];
  countryOptions: SelectOption[] = [{ value: '', label: 'All countries' }];
  serviceTypeOptions: SelectOption[] = [{ value: '', label: 'All services' }];

  private readonly slotCache = new Map<string, string>();

  async ngOnInit(): Promise<void> {
    const [doctors, specialities, countries, serviceTypes] = await Promise.all([
      firstValueFrom(this.doctorData.getVisibleDoctors()),
      firstValueFrom(this.catalogData.getSpecialities()),
      firstValueFrom(this.catalogData.getCountries()),
      firstValueFrom(this.catalogData.getServiceTypes()),
    ]);

    this.allDoctors.set(doctors);
    this.catalogSpecialities.set(specialities);
    this.catalogCountries.set(countries);
    this.catalogServiceTypes.set(serviceTypes);

    this.specialityOptions = [
      { value: '', label: 'All specialities' },
      ...specialities.map((s) => ({ value: s, label: s })),
    ];
    this.countryOptions = [
      { value: '', label: 'All countries' },
      ...countries.map((c) => ({ value: c, label: c })),
    ];
    this.serviceTypeOptions = [
      { value: '', label: 'All services' },
      ...serviceTypes.map((s) => ({ value: s, label: s })),
    ];

    this.apply();

    this.route.queryParamMap.subscribe((params) => {
      this.filters = {
        ...EMPTY_DOCTOR_FILTERS,
        name: params.get('name') ?? '',
        speciality: params.get('speciality') ?? '',
        country: params.get('country') ?? '',
        city: params.get('city') ?? '',
        serviceType: params.get('serviceType') ?? '',
      };
      this.apply();
    });
  }

  onFiltersChange(filters: DoctorSearchFilters): void {
    this.filters = filters;
    this.apply();
  }

  resetFilters(): void {
    this.filters = { ...EMPTY_DOCTOR_FILTERS };
    this.aiMatches.set([]);
    this.apply();
  }

  onAiFilters(filters: DoctorSearchFilters): void {
    this.filters = { ...this.filters, ...filters };
    this.apply();
  }

  onAiMatches(matches: AiDoctorMatch[]): void {
    this.aiMatches.set(matches);
    this.apply();
  }

  doctorMatchReason(doctorId: string): string | undefined {
    return getMatchReason(doctorId, this.aiMatches());
  }

  nextSlot(doctorId: string): string {
    return this.slotCache.get(doctorId) ?? 'Check availability';
  }

  private apply(): void {
    let doctors = filterDoctors(this.allDoctors(), this.filters);
    if (this.aiMatches().length) {
      doctors = sortDoctorsByMatches(doctors, this.aiMatches());
    }
    this.filtered.set(doctors);
    void this.loadSlots(doctors);
  }

  private async loadSlots(doctors: Doctor[]): Promise<void> {
    for (const doc of doctors) {
      if (this.slotCache.has(doc.id)) continue;
      const slots = await firstValueFrom(this.calendarData.getAvailableSlots(doc.id));
      const slot = slots.find((s) => s.available);
      this.slotCache.set(doc.id, slot ? formatNextSlot(slot.date, slot.time) : 'No slots available');
    }
  }
}
