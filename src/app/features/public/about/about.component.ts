import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PublicHeroComponent } from '../../../shared/components/public/public-hero/public-hero.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, PublicHeroComponent, IconComponent],
  template: `
    <app-public-hero
      variant="about"
      kicker="About us"
      badge="Our story"
      title="Making expert medical care accessible worldwide"
      lead="Doconnect is a telehealth platform connecting patients with verified specialists across oncology, cardiology, general practice, and more — through elegant, secure, and always-available digital care."
      [infoCards]="heroInfo"
      [highlights]="heroHighlights"
      [stats]="heroStats"
    />

    <section class="ui-public-section">
      <div class="ui-public-container grid gap-12 lg:grid-cols-2 lg:items-start">
        <div class="space-y-6 text-content-secondary leading-relaxed">
          <p>
            Founded to break down geographical barriers in healthcare, Doconnect enables secure video consultations,
            multidisciplinary team reviews, second opinions, and remote radiotherapy planning for hospitals worldwide.
          </p>
          <p>
            Our network spans six countries with specialists verified through GMC, MCI, AHPRA, and other international
            medical councils. Every consultation is encrypted, recorded for medical records, and handled under strict
            data protection standards.
          </p>
          <h3 class="pt-2 text-lg font-semibold text-content">Our mission</h3>
          <p>To ensure every patient has access to world-class medical expertise, regardless of location, timezone, or circumstance.</p>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          @for (stat of stats; track stat.label) {
            <div class="ui-public-stat !bg-surface">
              <app-icon [name]="stat.icon" [size]="24" className="ui-icon-accent" />
              <p class="ui-public-stat-value mt-4">{{ stat.value }}</p>
              <p class="ui-public-stat-label">{{ stat.label }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <section class="ui-public-section-muted">
      <div class="ui-public-container">
        <h2 class="text-2xl font-semibold text-content">Our values</h2>
        <div class="mt-10 grid gap-6 md:grid-cols-3">
          @for (v of values; track v.title) {
            <div class="ui-card ui-card-body">
              <app-icon [name]="v.icon" [size]="24" className="ui-icon-accent" />
              <h3 class="mt-4 font-semibold text-content">{{ v.title }}</h3>
              <p class="mt-2 text-sm leading-relaxed text-content-muted">{{ v.desc }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <section class="ui-public-section text-center">
      <div class="ui-public-container">
        <a routerLink="/contact" class="ui-btn-primary px-10 py-3">Contact Our Team</a>
      </div>
    </section>
  `,
})
export class AboutComponent {
  readonly heroStats = [
    { value: '8+', label: 'Verified specialists' },
    { value: '6', label: 'Countries' },
    { value: '1,200+', label: 'Consultations delivered' },
  ];

  readonly heroHighlights = [
    { icon: 'shield', text: 'GDPR compliant' },
    { icon: 'user-check', text: 'End-to-end encrypted' },
    { icon: 'badge-check', text: 'GMC & MCI verified' },
  ];

  readonly heroInfo = [
    { icon: 'globe', title: 'Global reach', subtitle: 'Six countries, one platform' },
    { icon: 'video', title: 'Remote care', subtitle: 'Consultations from anywhere' },
    { icon: 'heart', title: 'Patient-first', subtitle: 'Dignity in every interaction' },
  ];

  readonly stats = [
    { icon: 'users', value: '8+', label: 'Verified specialists' },
    { icon: 'globe', value: '6', label: 'Countries' },
    { icon: 'heart', value: '1,200+', label: 'Consultations delivered' },
    { icon: 'shield', value: '100%', label: 'Encrypted sessions' },
  ];

  readonly values = [
    { icon: 'heart', title: 'Patient-first', desc: 'Every design decision starts with the patient experience — clarity, dignity, and access.' },
    { icon: 'shield', title: 'Trust & safety', desc: 'Verified credentials, encrypted data, and transparent policies at every step.' },
    { icon: 'sparkles', title: 'Excellence', desc: 'We partner only with specialists who meet the highest clinical and professional standards.' },
  ];
}
