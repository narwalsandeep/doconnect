import { Component } from '@angular/core';
import { ADMIN_NAV } from '../../../core/config/nav.config';
import { PortalLayoutComponent } from '../portal-layout/portal-layout.component';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [PortalLayoutComponent],
  template: `<app-portal-layout [navItems]="nav" portalLabel="Admin" />`,
})
export class AdminShellComponent {
  readonly nav = ADMIN_NAV;
}
