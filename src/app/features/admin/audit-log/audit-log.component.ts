import { Component, inject } from '@angular/core';
import { MockDataService } from '../../../core/services/mock-data.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { DataTableComponent, TableColumn } from '../../../shared/components/data-table/data-table.component';
import { TableFilterDef } from '../../../shared/components/table-toolbar/table-toolbar.component';
import { allFilterOption } from '../../../shared/components/table-toolbar/table-filter.util';

@Component({
  selector: 'app-audit-log',
  standalone: true,
  imports: [PageHeaderComponent, DataTableComponent],
  template: `
    <div class="ui-portal-page">
      <app-page-header
        [breadcrumbs]="[{ label: 'Admin', route: '/admin/dashboard' }, { label: 'Audit Log' }]"
      >
        <span class="text-sm text-content-muted">{{ mock.auditLogs.length }} entries</span>
      </app-page-header>

      <app-data-table
        [columns]="columns"
        [data]="tableData"
        searchPlaceholder="Search audit log..."
        [filters]="filters"
      />
    </div>
  `,
})
export class AuditLogComponent {
  readonly mock = inject(MockDataService);

  readonly columns: TableColumn[] = [
    { key: 'timestamp', label: 'Timestamp', sortable: true },
    { key: 'user', label: 'User', sortable: true },
    { key: 'action', label: 'Action', sortable: true },
    { key: 'entity', label: 'Entity', sortable: true },
    { key: 'ip', label: 'IP Address', sortable: true },
  ];

  readonly filters: TableFilterDef[] = [
    {
      key: 'action',
      label: 'Action',
      placeholder: 'All actions',
      field: '_action',
      match: 'includes',
      options: [
        allFilterOption('All actions'),
        { value: 'approved', label: 'Approved' },
        { value: 'created', label: 'Created' },
        { value: 'cancelled', label: 'Cancelled' },
        { value: 'updated', label: 'Updated' },
      ],
    },
    {
      key: 'entity',
      label: 'Entity',
      placeholder: 'All entities',
      field: '_entity',
      match: 'includes',
      options: [
        allFilterOption('All entities'),
        { value: 'booking', label: 'Booking' },
        { value: 'doctor', label: 'Doctor' },
        { value: 'patient', label: 'Patient' },
        { value: 'payment', label: 'Payment' },
      ],
    },
  ];

  readonly tableData = this.mock.auditLogs.map((log) => ({
    id: log.id,
    timestamp: log.timestamp,
    user: log.user,
    action: log.action,
    entity: log.entity,
    ip: log.ip,
    _action: log.action.toLowerCase(),
    _entity: log.entity.toLowerCase(),
  }));
}
