import { Component } from '@angular/core';
import { DOCTOR_NAV } from '../../../core/config/nav.config';
import { PortalLayoutComponent } from '../portal-layout/portal-layout.component';

@Component({
  selector: 'app-doctor-shell',
  standalone: true,
  imports: [PortalLayoutComponent],
  template: `<app-portal-layout [navItems]="nav" portalLabel="Doctor" />`,
})
export class DoctorShellComponent {
  readonly nav = DOCTOR_NAV;
}
