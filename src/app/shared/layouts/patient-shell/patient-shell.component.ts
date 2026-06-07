import { Component } from '@angular/core';
import { PATIENT_NAV } from '../../../core/config/nav.config';
import { PortalLayoutComponent } from '../portal-layout/portal-layout.component';

@Component({
  selector: 'app-patient-shell',
  standalone: true,
  imports: [PortalLayoutComponent],
  template: `<app-portal-layout [navItems]="nav" portalLabel="Patient" />`,
})
export class PatientShellComponent {
  readonly nav = PATIENT_NAV;
}
