import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TableCardComponent } from '../table-card/table-card.component';
import {
  TableFilterDef,
  TableToolbarComponent,
} from '../table-toolbar/table-toolbar.component';

/**
 * Standard table layout: search/filters outside, table inside `ui-card ui-card-table`.
 * ng-content is never placed inside @if (Angular projection limitation).
 */
@Component({
  selector: 'app-table-section',
  standalone: true,
  imports: [TableToolbarComponent, TableCardComponent],
  host: { class: 'block' },
  template: `
    <div class="ui-table-section">
      @if (showToolbar) {
        <div class="ui-table-section-toolbar">
          <app-table-toolbar
            [search]="search"
            [searchPlaceholder]="searchPlaceholder"
            [filters]="filters"
            [filterValues]="filterValues"
            (searchChange)="onSearchChange($event)"
            (filterValuesChange)="onFilterValuesChange($event)"
          />
        </div>
      }

      <app-table-card [class.hidden]="!wrapTable">
        <ng-content />
      </app-table-card>
    </div>
  `,
})
export class TableSectionComponent {
  @Input() searchable = true;
  @Input() search = '';
  @Input() searchPlaceholder = 'Search...';
  @Input() filters: TableFilterDef[] = [];
  @Input() filterValues: Record<string, string> = {};
  /** When false, only the toolbar is shown (e.g. filtered card lists). */
  @Input() wrapTable = true;

  @Output() searchChange = new EventEmitter<string>();
  @Output() filterValuesChange = new EventEmitter<Record<string, string>>();

  get showToolbar(): boolean {
    return this.searchable || this.filters.length > 0;
  }

  onSearchChange(value: string): void {
    this.search = value;
    this.searchChange.emit(value);
  }

  onFilterValuesChange(values: Record<string, string>): void {
    this.filterValues = values;
    this.filterValuesChange.emit(values);
  }
}
