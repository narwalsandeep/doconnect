import { Component } from '@angular/core';

/** Card shell for tables — no control flow around ng-content. */
@Component({
  selector: 'app-table-card',
  standalone: true,
  host: { class: 'block' },
  template: `
    <div class="ui-card ui-card-table">
      <div class="ui-table-wrap">
        <ng-content />
      </div>
    </div>
  `,
})
export class TableCardComponent {}
