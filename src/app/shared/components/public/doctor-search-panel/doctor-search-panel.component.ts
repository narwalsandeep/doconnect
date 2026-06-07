import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../../icon/icon.component';
import { SelectComponent, SelectOption } from '../../select/select.component';
import { DoctorSearchFilters } from '../../../utils/doctor-search.util';

@Component({
  selector: 'app-doctor-search-panel',
  standalone: true,
  imports: [FormsModule, IconComponent, SelectComponent],
  template: `
    <div
      class="ui-search-panel"
      [class.ui-search-panel-elevated]="elevated && !compact"
      [class.ui-search-panel-compact]="compact"
    >
      @if (showHeader && !compact) {
        <div class="ui-search-panel-header">
          <div class="flex items-center gap-3">
            <div class="ui-search-panel-icon">
              <app-icon name="search" [size]="18" />
            </div>
            <div>
              <p class="text-sm font-semibold text-content">{{ title }}</p>
              @if (subtitle) {
                <p class="mt-0.5 text-xs text-content-muted">{{ subtitle }}</p>
              }
            </div>
          </div>
          @if (resultCount !== null) {
            <span class="ui-badge-brand shrink-0">{{ resultCount }} found</span>
          }
        </div>
      }

      @if (compact) {
        <div class="ui-search-toolbar">
          <div class="ui-search-toolbar-keyword">
            <label class="sr-only" for="doctor-search-name">Doctor or keyword</label>
            <div class="relative">
              <app-icon name="search" [size]="16" className="ui-search-field-icon" />
              <input
                id="doctor-search-name"
                type="search"
                class="ui-search-input"
                placeholder="Search by name, condition, or keyword..."
                [(ngModel)]="filters.name"
                (ngModelChange)="onFieldChange()"
                (keydown.enter)="submitSearch()"
              />
            </div>
          </div>

          <div class="ui-search-toolbar-filters">
            <div class="ui-search-toolbar-field">
              <label class="sr-only">Speciality</label>
              <app-select
                placeholder="Speciality"
                [(ngModel)]="filters.speciality"
                (ngModelChange)="onFieldChange()"
                [options]="specialityOptions"
              />
            </div>
            <div class="ui-search-toolbar-field">
              <label class="sr-only">Service type</label>
              <app-select
                placeholder="Service"
                [(ngModel)]="filters.serviceType"
                (ngModelChange)="onFieldChange()"
                [options]="serviceTypeOptions"
              />
            </div>
            <div class="ui-search-toolbar-field">
              <label class="sr-only">Country</label>
              <app-select
                placeholder="Country"
                [(ngModel)]="filters.country"
                (ngModelChange)="onFieldChange()"
                [options]="countryOptions"
              />
            </div>
            <div class="ui-search-toolbar-field">
              <label class="sr-only" for="doctor-search-city">City</label>
              <div class="relative">
                <app-icon name="map-pin" [size]="16" className="ui-search-field-icon" />
                <input
                  id="doctor-search-city"
                  type="text"
                  class="ui-search-input"
                  placeholder="City"
                  [(ngModel)]="filters.city"
                  (ngModelChange)="onFieldChange()"
                  (keydown.enter)="submitSearch()"
                />
              </div>
            </div>
          </div>

          <div class="ui-search-toolbar-actions">
            <button type="button" class="ui-btn-primary ui-btn-control ui-search-toolbar-search" (click)="submitSearch()">
              <app-icon name="search" [size]="16" />
              <span>Search</span>
            </button>
            <button type="button" class="ui-btn-muted ui-btn-control ui-search-toolbar-reset" (click)="clear.emit()">
              <app-icon name="rotate-ccw" [size]="16" />
              <span class="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>
      } @else {
        <div class="ui-search-panel-grid">
          <div class="ui-search-field ui-search-field-wide">
            <label class="ui-search-label" for="doctor-search-name-full">Doctor or keyword</label>
            <div class="relative">
              <app-icon name="search" [size]="16" className="ui-search-field-icon" />
              <input
                id="doctor-search-name-full"
                type="search"
                class="ui-search-input"
                placeholder="Name, condition, or specialty..."
                [(ngModel)]="filters.name"
                (ngModelChange)="onFieldChange()"
                (keydown.enter)="submitSearch()"
              />
            </div>
          </div>

          <div class="ui-search-field">
            <label class="ui-search-label">Speciality</label>
            <app-select
              placeholder="All specialities"
              [(ngModel)]="filters.speciality"
              (ngModelChange)="onFieldChange()"
              [options]="specialityOptions"
            />
          </div>

          <div class="ui-search-field">
            <label class="ui-search-label">Service type</label>
            <app-select
              placeholder="All services"
              [(ngModel)]="filters.serviceType"
              (ngModelChange)="onFieldChange()"
              [options]="serviceTypeOptions"
            />
          </div>

          <div class="ui-search-field">
            <label class="ui-search-label">Country</label>
            <app-select
              placeholder="All countries"
              [(ngModel)]="filters.country"
              (ngModelChange)="onFieldChange()"
              [options]="countryOptions"
            />
          </div>

          <div class="ui-search-field">
            <label class="ui-search-label" for="doctor-search-city-full">City</label>
            <div class="relative">
              <app-icon name="map-pin" [size]="16" className="ui-search-field-icon" />
              <input
                id="doctor-search-city-full"
                type="text"
                class="ui-search-input"
                placeholder="City or region"
                [(ngModel)]="filters.city"
                (ngModelChange)="onFieldChange()"
                (keydown.enter)="submitSearch()"
              />
            </div>
          </div>

          <div class="ui-search-field ui-search-field-actions">
            <label class="ui-search-label invisible" aria-hidden="true">Actions</label>
            <div class="ui-search-field-action-row">
              <button type="button" class="ui-btn-primary ui-btn-control flex-1" (click)="submitSearch()">
                <app-icon name="search" [size]="16" /> Search
              </button>
              <button type="button" class="ui-btn-muted ui-btn-control flex-1" (click)="clear.emit()">
                <app-icon name="rotate-ccw" [size]="16" /> Reset
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class DoctorSearchPanelComponent {
  @Input({ required: true }) filters!: DoctorSearchFilters;
  @Input() title = 'Find your specialist';
  @Input() subtitle = 'Search doctors, specialities, and medical services worldwide';
  @Input() specialityOptions: SelectOption[] = [];
  @Input() countryOptions: SelectOption[] = [];
  @Input() serviceTypeOptions: SelectOption[] = [];
  @Input() resultCount: number | null = null;
  @Input() elevated = true;
  @Input() compact = false;
  @Input() showHeader = true;
  @Input() liveSearch = true;

  @Output() filtersChange = new EventEmitter<DoctorSearchFilters>();
  @Output() search = new EventEmitter<DoctorSearchFilters>();
  @Output() clear = new EventEmitter<void>();

  onFieldChange(): void {
    if (this.liveSearch) {
      this.emitChange();
    }
  }

  submitSearch(): void {
    this.search.emit({ ...this.filters });
    this.emitChange();
  }

  emitChange(): void {
    this.filtersChange.emit({ ...this.filters });
  }
}
