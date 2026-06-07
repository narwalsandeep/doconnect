import { Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from './core/guards/auth.guard';
import { AuthLayoutComponent } from './shared/layouts/auth-layout/auth-layout.component';
import { PublicLayoutComponent } from './shared/layouts/public-layout/public-layout.component';
import { DoctorShellComponent } from './shared/layouts/doctor-shell/doctor-shell.component';
import { PatientShellComponent } from './shared/layouts/patient-shell/patient-shell.component';
import { AdminShellComponent } from './shared/layouts/admin-shell/admin-shell.component';

export const routes: Routes = [
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      { path: '', loadComponent: () => import('./features/public/home/home.component').then((m) => m.HomeComponent) },
      { path: 'doctors/:id', loadComponent: () => import('./features/public/doctor-profile/doctor-profile.component').then((m) => m.DoctorProfileComponent) },
      { path: 'blogs', loadComponent: () => import('./features/public/blogs/blogs.component').then((m) => m.PublicBlogsComponent) },
      { path: 'blogs/:id', loadComponent: () => import('./features/public/blog-detail/blog-detail.component').then((m) => m.PublicBlogDetailComponent) },
      { path: 'about', loadComponent: () => import('./features/public/about/about.component').then((m) => m.AboutComponent) },
      { path: 'services', loadComponent: () => import('./features/public/services/services.component').then((m) => m.ServicesComponent) },
      { path: 'faq', loadComponent: () => import('./features/public/faq/faq.component').then((m) => m.FaqComponent) },
      { path: 'contact', loadComponent: () => import('./features/public/contact/contact.component').then((m) => m.ContactComponent) },
      { path: 'find-doctors', loadComponent: () => import('./features/public/find-doctors/find-doctors.component').then((m) => m.FindDoctorsComponent) },
    ],
  },
  {
    path: 'auth',
    component: AuthLayoutComponent,
    canActivate: [guestGuard],
    children: [
      { path: 'login', loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent) },
      { path: 'signup', loadComponent: () => import('./features/auth/signup/signup.component').then((m) => m.SignupComponent) },
      { path: 'forgot-password', loadComponent: () => import('./features/auth/forgot-password/forgot-password.component').then((m) => m.ForgotPasswordComponent) },
      { path: 'verify-otp', loadComponent: () => import('./features/auth/verify-otp/verify-otp.component').then((m) => m.VerifyOtpComponent) },
      { path: '', redirectTo: 'login', pathMatch: 'full' },
    ],
  },
  {
    path: 'doctor',
    component: DoctorShellComponent,
    canActivate: [authGuard, roleGuard(['doctor'])],
    children: [
      { path: 'dashboard', loadComponent: () => import('./features/doctor/dashboard/dashboard.component').then((m) => m.DashboardComponent) },
      { path: 'profile', loadComponent: () => import('./features/doctor/profile/profile.component').then((m) => m.ProfileComponent) },
      { path: 'practice', loadComponent: () => import('./features/doctor/practice/practice.component').then((m) => m.PracticeComponent) },
      { path: 'bank-details', redirectTo: 'practice', pathMatch: 'full' },
      { path: 'experience', redirectTo: 'practice', pathMatch: 'full' },
      { path: 'charges', redirectTo: 'practice', pathMatch: 'full' },
      { path: 'availability', loadComponent: () => import('./features/doctor/availability/availability.component').then((m) => m.AvailabilityComponent) },
      { path: 'bookings', loadComponent: () => import('./features/doctor/bookings/bookings.component').then((m) => m.BookingsComponent) },
      { path: 'bookings/:id', loadComponent: () => import('./features/doctor/booking-detail/booking-detail.component').then((m) => m.BookingDetailComponent) },
      { path: 'patients', loadComponent: () => import('./features/doctor/patients/patients.component').then((m) => m.PatientsComponent) },
      { path: 'patients/:id', loadComponent: () => import('./features/doctor/patient-detail/patient-detail.component').then((m) => m.PatientDetailComponent) },
      { path: 'recordings', loadComponent: () => import('./features/doctor/recordings/recordings.component').then((m) => m.RecordingsComponent) },
      { path: 'blogs', loadComponent: () => import('./features/doctor/blogs/blogs.component').then((m) => m.BlogsComponent) },
      { path: 'reviews', loadComponent: () => import('./features/doctor/reviews/reviews.component').then((m) => m.ReviewsComponent) },
      { path: 'settings', loadComponent: () => import('./features/doctor/settings/settings.component').then((m) => m.SettingsComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
  {
    path: 'patient',
    component: PatientShellComponent,
    canActivate: [authGuard, roleGuard(['patient'])],
    children: [
      { path: 'dashboard', loadComponent: () => import('./features/patient/dashboard/dashboard.component').then((m) => m.DashboardComponent) },
      { path: 'profile', loadComponent: () => import('./features/patient/profile/profile.component').then((m) => m.ProfileComponent) },
      { path: 'search', loadComponent: () => import('./features/patient/search/search.component').then((m) => m.SearchComponent) },
      { path: 'book/:doctorId', loadComponent: () => import('./features/patient/booking-wizard/booking-wizard.component').then((m) => m.BookingWizardComponent) },
      { path: 'appointments', loadComponent: () => import('./features/patient/appointments/appointments.component').then((m) => m.AppointmentsComponent) },
      { path: 'appointments/:id', loadComponent: () => import('./features/patient/appointment-detail/appointment-detail.component').then((m) => m.AppointmentDetailComponent) },
      { path: 'payments', loadComponent: () => import('./features/patient/payments/payments.component').then((m) => m.PaymentsComponent) },
      { path: 'reviews', loadComponent: () => import('./features/patient/reviews/reviews.component').then((m) => m.ReviewsComponent) },
      { path: 'settings', loadComponent: () => import('./features/patient/settings/settings.component').then((m) => m.SettingsComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
  {
    path: 'admin',
    component: AdminShellComponent,
    canActivate: [authGuard, roleGuard(['admin'])],
    children: [
      { path: 'dashboard', loadComponent: () => import('./features/admin/dashboard/dashboard.component').then((m) => m.DashboardComponent) },
      { path: 'signups', loadComponent: () => import('./features/admin/signups/signups.component').then((m) => m.SignupsComponent) },
      { path: 'doctors', loadComponent: () => import('./features/admin/doctors/doctors.component').then((m) => m.DoctorsComponent) },
      { path: 'doctors/:id', loadComponent: () => import('./features/admin/doctor-detail/doctor-detail.component').then((m) => m.DoctorDetailComponent) },
      { path: 'patients', loadComponent: () => import('./features/admin/patients/patients.component').then((m) => m.PatientsComponent) },
      { path: 'patients/:id', loadComponent: () => import('./features/admin/patient-detail/patient-detail.component').then((m) => m.PatientDetailComponent) },
      { path: 'teams', loadComponent: () => import('./features/admin/teams/teams.component').then((m) => m.TeamsComponent) },
      { path: 'bookings', loadComponent: () => import('./features/admin/bookings/bookings.component').then((m) => m.BookingsComponent) },
      { path: 'reviews', loadComponent: () => import('./features/admin/reviews/reviews.component').then((m) => m.ReviewsComponent) },
      { path: 'reports', loadComponent: () => import('./features/admin/reports/reports.component').then((m) => m.ReportsComponent) },
      { path: 'payouts', loadComponent: () => import('./features/admin/payouts/payouts.component').then((m) => m.PayoutsComponent) },
      { path: 'audit-log', loadComponent: () => import('./features/admin/audit-log/audit-log.component').then((m) => m.AuditLogComponent) },
      { path: 'settings', loadComponent: () => import('./features/admin/settings/settings.component').then((m) => m.SettingsComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
  {
    path: 'consultation/:bookingId',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/consultation/consultation-shell.component').then((m) => m.ConsultationShellComponent),
    children: [
      { path: '', redirectTo: 'lobby', pathMatch: 'full' },
      {
        path: 'lobby',
        loadComponent: () =>
          import('./features/consultation/lobby/lobby.component').then((m) => m.ConsultationLobbyComponent),
      },
      {
        path: 'room',
        loadComponent: () =>
          import('./features/consultation/room/room.component').then((m) => m.ConsultationRoomComponent),
      },
      {
        path: 'complete',
        loadComponent: () =>
          import('./features/consultation/complete/complete.component').then((m) => m.ConsultationCompleteComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
