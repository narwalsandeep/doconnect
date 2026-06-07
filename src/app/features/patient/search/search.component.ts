import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { PageContextService } from '../../../core/services/page-context.service';
import { AuthService } from '../../../core/services/auth.service';
import { Doctor } from '../../../core/models';
import { DoctorDataService } from '../../../core/data/services/doctor-data.service';
import { CatalogDataService } from '../../../core/data/services/catalog-data.service';
import { CalendarDataService } from '../../../core/data/services/calendar-data.service';
import { DoctorCardComponent } from '../../../shared/components/public/doctor-card/doctor-card.component';
import { DoctorSearchPanelComponent } from '../../../shared/components/public/doctor-search-panel/doctor-search-panel.component';
import { SelectOption } from '../../../shared/components/select/select.component';
import { AiDoctorMatcherComponent } from '../../../shared/components/ai/ai-doctor-matcher/ai-doctor-matcher.component';
import { AiDoctorMatch } from '../../../core/models/ai.models';
import { getMatchReason, sortDoctorsByMatches } from '../../../core/utils/ai-doctor-match.util';
import {
  DoctorSearchFilters,
  EMPTY_DOCTOR_FILTERS,
  filterDoctors,
  formatNextSlot,
} from '../../../shared/utils/doctor-search.util';

@Component({
  selector: 'app-patient-search',
  standalone: true,
  imports: [DoctorSearchPanelComponent, DoctorCardComponent, AiDoctorMatcherComponent],
  template: `
    <div class="ui-portal-page">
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
          title="Find a specialist"
          [subtitle]="'Showing doctors available in ' + patientCountry"
          [filters]="filters"
          [resultCount]="filtered().length"
          [specialityOptions]="specialityOptions"
          [countryOptions]="countryOptions"
          [serviceTypeOptions]="serviceTypeOptions"
          (filtersChange)="onFiltersChange($event)"
          (clear)="resetFilters()"
        />
      </div>

      <div class="mt-6 flex flex-col gap-2.5">
        @for (doc of filtered(); track doc.id) {
          <app-doctor-card
            layout="row"
            [doctor]="doc"
            [nextSlot]="nextSlot(doc.id)"
            [matchReason]="doctorMatchReason(doc.id)"
          />
        } @empty {
          <div class="ui-card py-16 text-center text-content-muted">
            No doctors match your search. Try adjusting filters.
          </div>
        }
      </div>
    </div>
  `,
})
export class SearchComponent implements OnInit, OnDestroy {
  private readonly doctorData = inject(DoctorDataService);
  private readonly catalogData = inject(CatalogDataService);
  private readonly calendarData = inject(CalendarDataService);
  readonly auth = inject(AuthService);
  private readonly pageContext = inject(PageContextService);

  readonly patientCountry = this.auth.currentUser()?.country ?? 'United Kingdom';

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
  private initialDoctors: Doctor[] = [];

  async ngOnInit(): Promise<void> {
    this.pageContext.set({
      subtitle: 'Search verified specialists — showing doctors in ' + this.patientCountry,
    });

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

    this.initialDoctors = this.filterByPatientCountry(doctors);
    this.filtered.set(this.initialDoctors);
    void this.loadSlots(this.initialDoctors);
  }

  ngOnDestroy(): void {
    this.pageContext.clearOverride();
  }

  onFiltersChange(f: DoctorSearchFilters): void {
    this.filters = f;
    this.applyFilters();
  }

  onAiFilters(f: DoctorSearchFilters): void {
    this.filters = { ...this.filters, ...f };
    this.applyFilters();
  }

  onAiMatches(matches: AiDoctorMatch[]): void {
    this.aiMatches.set(matches);
    this.applyFilters();
  }

  resetFilters(): void {
    this.filters = { ...EMPTY_DOCTOR_FILTERS };
    this.aiMatches.set([]);
    this.filtered.set(this.initialDoctors);
  }

  doctorMatchReason(doctorId: string): string | undefined {
    return getMatchReason(doctorId, this.aiMatches());
  }

  nextSlot(doctorId: string): string {
    return this.slotCache.get(doctorId) ?? 'No slots';
  }

  private applyFilters(): void {
    let doctors = filterDoctors(this.allDoctors(), this.filters);
    if (this.aiMatches().length) {
      doctors = sortDoctorsByMatches(doctors, this.aiMatches());
    }
    this.filtered.set(doctors);
    void this.loadSlots(doctors);
  }

  private filterByPatientCountry(doctors: Doctor[]): Doctor[] {
    const country = this.auth.currentUser()?.country;
    const local = doctors.filter((d) => d.country === country);
    return local.length ? local : doctors;
  }

  private async loadSlots(doctors: Doctor[]): Promise<void> {
    for (const doc of doctors) {
      if (this.slotCache.has(doc.id)) continue;
      const slots = await firstValueFrom(this.calendarData.getAvailableSlots(doc.id));
      const slot = slots.find((s) => s.available);
      this.slotCache.set(doc.id, slot ? formatNextSlot(slot.date, slot.time) : 'No slots');
    }
  }
}
