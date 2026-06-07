import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MockDataService } from '../../../core/services/mock-data.service';
import { DoctorCardComponent } from '../../../shared/components/public/doctor-card/doctor-card.component';
import { PublicHeroComponent } from '../../../shared/components/public/public-hero/public-hero.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { formatNextSlot } from '../../../shared/utils/doctor-search.util';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, DoctorCardComponent, PublicHeroComponent, IconComponent],
  template: `
    <app-public-hero
      variant="home"
      badge="Trusted medical network"
      title="Find expert doctors. Book care with confidence."
      lead="Doconnect connects you with verified specialists across oncology, cardiology, general practice, and more — through secure video consultations, second opinions, and multidisciplinary reviews."
      [infoCards]="heroInfo"
      [highlights]="heroHighlights"
      [stats]="heroStats"
    >
      <div class="mt-8 flex flex-wrap gap-3">
        <a routerLink="/find-doctors" class="ui-btn-primary px-6 py-3">Find a Doctor</a>
        <a routerLink="/services" class="ui-btn-secondary px-6 py-3">View Services</a>
      </div>
    </app-public-hero>

    <!-- Specialities -->
    <section class="ui-public-section">
      <div class="ui-public-container">
        <p class="ui-public-kicker">Browse by expertise</p>
        <h2 class="mt-2 text-2xl font-semibold tracking-tight text-content sm:text-3xl">Medical specialities</h2>
        <p class="mt-3 max-w-2xl text-content-muted">From oncology to cardiology — discover specialists across every major field.</p>
        <div class="mt-10 flex flex-wrap gap-3">
          @for (spec of mock.specialities; track spec) {
            <a
              [routerLink]="['/find-doctors']"
              [queryParams]="{ speciality: spec }"
              class="ui-specialty-chip"
            >
              <app-icon name="stethoscope" [size]="14" />
              {{ spec }}
            </a>
          }
        </div>
      </div>
    </section>

    <!-- Featured -->
    <section class="ui-public-section-muted">
      <div class="ui-public-container">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 class="text-2xl font-semibold tracking-tight text-content">Featured specialists</h2>
            <p class="mt-2 text-sm text-content-muted">Hand-picked experts from our verified global network</p>
          </div>
          <a routerLink="/find-doctors" class="ui-btn-secondary shrink-0">Search all doctors</a>
        </div>
        <div class="mt-10 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          @for (doc of featuredDoctors; track doc.id) {
            <app-doctor-card [doctor]="doc" [nextSlot]="nextSlot(doc.id)" />
          }
        </div>
      </div>
    </section>

    <!-- Services -->
    <section class="ui-public-section">
      <div class="ui-public-container">
        <p class="ui-public-kicker text-center">What we offer</p>
        <h2 class="mt-2 text-center text-2xl font-semibold tracking-tight text-content sm:text-3xl">Medical services on Doconnect</h2>
        <p class="mx-auto mt-3 max-w-2xl text-center text-content-muted">Comprehensive care pathways — from first consultation to ongoing follow-up and hospital partnerships.</p>
        <div class="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          @for (svc of services; track svc.title) {
            <div class="ui-service-tile">
              <div class="ui-service-tile-icon">
                <app-icon [name]="svc.icon" [size]="22" className="ui-icon-accent" />
              </div>
              <h3 class="mt-5 text-lg font-semibold text-content">{{ svc.title }}</h3>
              <p class="mt-2 flex-1 text-sm leading-relaxed text-content-muted">{{ svc.desc }}</p>
              <a [routerLink]="svc.link" class="mt-6 inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700">
                Learn more <app-icon name="arrow-right" [size]="14" />
              </a>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- How it works -->
    <section class="ui-public-section-muted">
      <div class="ui-public-container">
        <p class="ui-public-kicker text-center">Simple process</p>
        <h2 class="mt-2 text-center text-2xl font-semibold tracking-tight text-content sm:text-3xl">How Doconnect works</h2>
        <div class="mt-12 grid gap-6 md:grid-cols-3">
          @for (step of steps; track step.title; let i = $index) {
            <div class="ui-step-card">
              <div class="ui-step-number">{{ i + 1 }}</div>
              <app-icon [name]="step.icon" [size]="24" className="ui-icon-accent" />
              <h3 class="mt-4 font-semibold text-content">{{ step.title }}</h3>
              <p class="mt-2 text-sm leading-relaxed text-content-muted">{{ step.desc }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- Trust -->
    <section class="ui-public-section">
      <div class="ui-public-container grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          <p class="ui-public-kicker">Trust & compliance</p>
          <h2 class="mt-2 text-2xl font-semibold tracking-tight text-content sm:text-3xl">Care you can trust, globally</h2>
          <p class="mt-4 leading-relaxed text-content-muted">
            Every doctor is verified with professional registration. Consultations are encrypted, recorded for your records,
            and handled under GDPR and UK Data Protection standards.
          </p>
          <ul class="mt-8 space-y-4">
            @for (item of trustItems; track item) {
              <li class="flex gap-3 text-sm text-content-secondary">
                <app-icon name="check" [size]="18" className="mt-0.5 shrink-0 ui-icon-accent" />
                {{ item }}
              </li>
            }
          </ul>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          @for (badge of trustBadges; track badge.label) {
            <div class="ui-card ui-card-body text-center">
              <app-icon [name]="badge.icon" [size]="28" className="mx-auto ui-icon-accent" />
              <p class="mt-3 font-semibold text-content">{{ badge.label }}</p>
              <p class="mt-1 text-xs text-content-muted">{{ badge.desc }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="ui-public-section-muted">
      <div class="ui-public-container">
        <div class="mx-auto max-w-4xl rounded-card border border-border bg-surface p-10 text-center shadow-elevated sm:p-14">
          <app-icon name="sparkles" [size]="32" className="mx-auto ui-icon-accent" />
          <h2 class="mt-4 text-2xl font-semibold text-content sm:text-3xl">Ready to find your specialist?</h2>
          <p class="mx-auto mt-3 max-w-xl text-content-muted">Create a free account to book consultations, upload medical records, and manage your care journey.</p>
          <div class="mt-8 flex flex-wrap justify-center gap-3">
            <a routerLink="/auth/signup" class="ui-btn-primary px-8 py-3">Get Started</a>
            <a routerLink="/find-doctors" class="ui-btn-secondary px-8 py-3">Search Doctors</a>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class HomeComponent {
  readonly mock = inject(MockDataService);

  readonly doctorCount = this.mock.doctors.filter((d) => d.searchVisible).length;
  readonly featuredDoctors = this.mock.doctors.filter((d) => d.searchVisible).slice(0, 6);

  readonly heroStats = [
    { value: `${this.doctorCount}+`, label: 'Verified specialists' },
    { value: `${this.mock.specialities.length}`, label: 'Medical specialities' },
    { value: `${this.mock.countries.length}`, label: 'Countries served' },
    { value: '24/7', label: 'Booking availability' },
  ];

  readonly heroHighlights = [
    { icon: 'shield', text: 'GDPR compliant' },
    { icon: 'video', text: 'Secure video rooms' },
    { icon: 'badge-check', text: 'Credential verified' },
  ];

  readonly heroInfo = [
    { icon: 'globe', title: 'Global network', subtitle: 'Specialists across six countries' },
    { icon: 'calendar', title: 'Easy booking', subtitle: '48-hour advance slots' },
    { icon: 'heart', title: 'Patient-first', subtitle: 'Care centred around you' },
  ];

  readonly services = [
    { icon: 'video', title: 'Video Consultation', desc: 'One-to-one HD consultations with specialists worldwide. Secure, recorded, and available 24/7.', link: '/services' },
    { icon: 'users', title: 'MDT Review', desc: 'Multidisciplinary team sessions bringing together oncologists, surgeons, and radiologists.', link: '/services' },
    { icon: 'clipboard-list', title: 'Second Opinion', desc: 'Independent expert review of your diagnosis and treatment plan before major decisions.', link: '/services' },
    { icon: 'heart', title: 'Chronic Care', desc: 'Ongoing follow-up for long-term conditions with the same trusted specialist.', link: '/services' },
    { icon: 'scan-line', title: 'Radiotherapy Planning', desc: 'B2B remote planning services for NHS and private cancer hospitals.', link: '/services' },
    { icon: 'brain', title: 'Specialist Referrals', desc: 'GP and cross-specialty referrals into our verified doctor network.', link: '/find-doctors' },
  ];

  readonly steps = [
    { icon: 'search', title: 'Search & compare', desc: 'Filter by speciality, service type, location, and availability to find your ideal doctor.' },
    { icon: 'calendar', title: 'Book securely', desc: 'Choose a slot from 48 hours ahead, pay online, and upload reports before your session.' },
    { icon: 'video', title: 'Consult with confidence', desc: 'Join a secure video room. Sessions are recorded and accessible for 90 days.' },
  ];

  readonly trustItems = [
    'Verified GMC, MCI, and international registrations',
    'End-to-end encrypted video consultations',
    'GDPR & UK Data Protection Act compliant',
    'Moderated patient reviews',
    '90-day secure recording access',
  ];

  readonly trustBadges = [
    { icon: 'shield', label: 'Secure', desc: 'Bank-grade encryption' },
    { icon: 'badge-check', label: 'Verified', desc: 'Credential checks' },
    { icon: 'globe', label: 'Global', desc: '6+ countries' },
    { icon: 'heart', label: 'Patient-first', desc: 'Care-centred design' },
  ];

  nextSlot(doctorId: string): string {
    const slot = this.mock.getAvailableSlots(doctorId).find((s) => s.available);
    if (!slot) return 'Check availability';
    return formatNextSlot(slot.date, slot.time);
  }
}
