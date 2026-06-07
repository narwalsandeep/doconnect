import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../icon/icon.component';
import { SelectComponent, SelectOption } from '../select/select.component';

export interface TableFilterDef {
  key: string;
  label: string;
  placeholder?: string;
  options: SelectOption[];
  /** Row field to match against. Defaults to `key`. */
  field?: string;
  /** `exact` (default) or `includes` */
  match?: 'exact' | 'includes';
}

@Component({
  selector: 'app-table-toolbar',
  standalone: true,
  imports: [FormsModule, IconComponent, SelectComponent],
  template: `
    <div class="ui-table-toolbar">
      <div class="ui-table-toolbar-search">
        <app-icon name="search" [size]="16" className="ui-table-toolbar-search-icon" />
        <input
          type="search"
          class="ui-table-toolbar-input"
          [placeholder]="searchPlaceholder"
          [(ngModel)]="search"
          (ngModelChange)="onSearchChange($event)"
        />
      </div>

      @if (filters.length) {
        <div class="ui-table-toolbar-filters">
          @for (filter of filters; track filter.key) {
            <div class="ui-table-toolbar-filter">
              <span class="ui-table-toolbar-filter-label">{{ filter.label }}</span>
              <app-select
                [placeholder]="filter.placeholder ?? filter.label"
                [options]="filter.options"
                [ngModel]="filterValues[filter.key]"
                (ngModelChange)="onFilterChange(filter.key, $event)"
              />
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class TableToolbarComponent implements OnChanges {
  @Input() search = '';
  @Input() searchPlaceholder = 'Search...';
  @Input() filters: TableFilterDef[] = [];
  @Input() filterValues: Record<string, string> = {};

  @Output() searchChange = new EventEmitter<string>();
  @Output() filterValuesChange = new EventEmitter<Record<string, string>>();

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['filters'] && this.filters.length) {
      const next = { ...this.filterValues };
      for (const filter of this.filters) {
        if (!(filter.key in next)) {
          next[filter.key] = '';
        }
      }
      this.filterValues = next;
    }
  }

  onSearchChange(value: string): void {
    this.search = value;
    this.searchChange.emit(value);
  }

  onFilterChange(key: string, value: string): void {
    this.filterValuesChange.emit({ ...this.filterValues, [key]: value });
  }
}
