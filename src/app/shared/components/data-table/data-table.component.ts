import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { TableCardComponent } from '../table-card/table-card.component';
import {
  TableFilterDef,
  TableToolbarComponent,
} from '../table-toolbar/table-toolbar.component';
import { applyTableFilters, createFilterValues } from '../table-toolbar/table-filter.util';

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [TableToolbarComponent, TableCardComponent],
  host: { class: 'block' },
  template: `
    <div class="ui-table-section">
      @if (searchable || filters.length) {
        <div class="ui-table-section-toolbar">
          <app-table-toolbar
            [search]="searchTerm"
            [searchPlaceholder]="searchPlaceholder"
            [filters]="filters"
            [filterValues]="filterValues"
            (searchChange)="onSearch($event)"
            (filterValuesChange)="onFiltersChange($event)"
          />
        </div>
      }

      <app-table-card>
        <table class="ui-table">
          <thead>
            <tr>
              @for (col of columns; track col.key) {
                <th>
                  @if (col.sortable) {
                    <button type="button" class="flex items-center gap-1 hover:text-brand-600" (click)="sort(col.key)">
                      {{ col.label }}
                      @if (sortKey === col.key) {
                        <span>{{ sortDir === 'asc' ? '↑' : '↓' }}</span>
                      }
                    </button>
                  } @else {
                    {{ col.label }}
                  }
                </th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of filteredData; track trackBy(row)) {
              <tr class="cursor-pointer" (click)="rowClick.emit(row)">
                @for (col of columns; track col.key) {
                  <td>{{ row[col.key] }}</td>
                }
              </tr>
            } @empty {
              <tr>
                <td [attr.colspan]="columns.length" class="py-8 text-center text-content-muted">
                  No records found.
                </td>
              </tr>
            }
          </tbody>
        </table>
      </app-table-card>
    </div>
  `,
})
export class DataTableComponent implements OnChanges, OnInit {
  @Input({ required: true }) columns!: TableColumn[];
  @Input({ required: true }) data: Record<string, unknown>[] = [];
  @Input() searchable = true;
  @Input() searchPlaceholder = 'Search...';
  @Input() filters: TableFilterDef[] = [];

  @Output() searchChange = new EventEmitter<string>();
  @Output() filterChange = new EventEmitter<Record<string, string>>();
  @Output() rowClick = new EventEmitter<Record<string, unknown>>();

  searchTerm = '';
  filterValues: Record<string, string> = {};
  filteredData: Record<string, unknown>[] = [];
  sortKey = '';
  sortDir: 'asc' | 'desc' = 'asc';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['filters']) {
      this.filterValues = createFilterValues(this.filters);
    }
    if (changes['data'] || changes['filters']) {
      this.applyFilter();
    }
  }

  ngOnInit(): void {
    this.filterValues = createFilterValues(this.filters);
    this.applyFilter();
  }

  onSearch(term: string): void {
    this.searchTerm = term;
    this.applyFilter();
    this.searchChange.emit(term);
  }

  onFiltersChange(values: Record<string, string>): void {
    this.filterValues = values;
    this.applyFilter();
    this.filterChange.emit(values);
  }

  sort(key: string): void {
    if (this.sortKey === key) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = key;
      this.sortDir = 'asc';
    }
    this.applyFilter();
  }

  trackBy(row: Record<string, unknown>): string {
    return String(row['id'] ?? JSON.stringify(row));
  }

  private applyFilter(): void {
    let result = applyTableFilters(this.data, this.searchTerm, this.filterValues, this.filters);

    if (this.sortKey) {
      result = [...result].sort((a, b) => {
        const av = String(a[this.sortKey] ?? '');
        const bv = String(b[this.sortKey] ?? '');
        const cmp = av.localeCompare(bv);
        return this.sortDir === 'asc' ? cmp : -cmp;
      });
    }

    this.filteredData = result;
  }
}
