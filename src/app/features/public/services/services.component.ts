import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PublicHeroComponent } from '../../../shared/components/public/public-hero/public-hero.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [RouterLink, PublicHeroComponent, IconComponent],
  template: `
    <app-public-hero
      variant="services"
      kicker="Medical services"
      badge="End-to-end care"
      title="Comprehensive care, delivered remotely."
      lead="From video consultations to hospital-grade radiotherapy planning — Doconnect offers a full spectrum of medical services through verified specialists worldwide."
      [infoCards]="heroInfo"
      [highlights]="heroHighlights"
    />

    <section class="ui-public-section">
      <div class="ui-public-container">
        <div class="grid gap-8 lg:grid-cols-2">
          @for (svc of services; track svc.title) {
            <article class="ui-service-tile !p-8">
              <div class="ui-service-tile-icon !h-14 !w-14">
                <app-icon [name]="svc.icon" [size]="26" className="ui-icon-accent" />
              </div>
              <h2 class="mt-6 text-xl font-semibold text-content">{{ svc.title }}</h2>
              <p class="mt-3 text-sm leading-relaxed text-content-muted">{{ svc.summary }}</p>
              <ul class="mt-6 space-y-2.5">
                @for (point of svc.points; track point) {
                  <li class="flex gap-2 text-sm text-content-secondary">
                    <app-icon name="check" [size]="14" className="mt-0.5 shrink-0 ui-icon-accent" />
                    {{ point }}
                  </li>
                }
              </ul>
              <a [routerLink]="svc.ctaLink" class="ui-btn-primary mt-8 inline-flex">{{ svc.cta }}</a>
            </article>
          }
        </div>
      </div>
    </section>

    <section class="ui-public-section-muted">
      <div class="ui-public-container text-center">
        <h2 class="text-2xl font-semibold text-content">Not sure which service you need?</h2>
        <p class="mx-auto mt-3 max-w-xl text-content-muted">Search our network of specialists or speak with our care team.</p>
        <div class="mt-8 flex flex-wrap justify-center gap-3">
          <a routerLink="/find-doctors" class="ui-btn-primary px-8">Find a Doctor</a>
          <a routerLink="/contact" class="ui-btn-secondary px-8">Contact Us</a>
        </div>
      </div>
    </section>
  `,
})
export class ServicesComponent {
  readonly heroHighlights = [
    { icon: 'shield', text: 'Encrypted sessions' },
    { icon: 'clock', text: '90-day recording access' },
    { icon: 'globe', text: 'Six countries served' },
  ];

  readonly heroInfo = [
    { icon: 'video', title: 'Tele consultation', subtitle: 'HD video with specialists' },
    { icon: 'clipboard-list', title: 'Second opinion', subtitle: 'Independent expert review' },
    { icon: 'users', title: 'MDT review', subtitle: 'Multidisciplinary panels' },
  ];

  readonly services = [
    {
      icon: 'video',
      title: 'Tele Consultation',
      summary: 'Secure one-to-one and MDT video sessions with board-certified specialists across all major medical fields.',
      points: [
        'HD video with audio fallback',
        'All cancer types and general specialities',
        '30-minute appointment slots',
        'Recorded sessions — 90-day access',
        '48-hour advance booking',
      ],
      cta: 'Find a Doctor',
      ctaLink: '/find-doctors',
    },
    {
      icon: 'clipboard-list',
      title: 'Second Opinion',
      summary: 'Independent expert review of your diagnosis, scans, and treatment plan before you commit to a path forward.',
      points: [
        'Upload reports and imaging securely',
        'Written summary within 72 hours',
        'Optional follow-up video call',
        'Oncology, cardiology, and more',
      ],
      cta: 'Get a Second Opinion',
      ctaLink: '/find-doctors',
    },
    {
      icon: 'users',
      title: 'MDT Review',
      summary: 'Multidisciplinary team consultations bringing together surgeons, oncologists, radiologists, and pathologists.',
      points: [
        'Coordinated case review',
        'Shared treatment recommendations',
        'Ideal for complex diagnoses',
        'Up to 30 parallel sessions supported',
      ],
      cta: 'Book MDT Session',
      ctaLink: '/find-doctors',
    },
    {
      icon: 'scan-line',
      title: 'Remote Radiotherapy Planning',
      summary: 'B2B service for NHS oncology departments and private cancer hospitals requiring expert planning support.',
      points: [
        'IMRT, VMAT, and proton planning',
        'Quality assurance peer review',
        'Secure DICOM data transfer',
        'Dedicated hospital account manager',
      ],
      cta: 'Enquire Now',
      ctaLink: '/contact',
    },
    {
      icon: 'heart',
      title: 'Chronic Care Follow-up',
      summary: 'Long-term management of ongoing conditions with the same trusted specialist — without repeated hospital visits.',
      points: [
        'Scheduled follow-up slots',
        'Medication review and adjustments',
        'Care plan continuity',
        'Patient portal access',
      ],
      cta: 'Start Follow-up Care',
      ctaLink: '/auth/signup',
    },
    {
      icon: 'building-2',
      title: 'Hospital & GP Partnerships',
      summary: 'White-label referral pathways and specialist access for primary care networks and hospital groups.',
      points: [
        'Bulk specialist access',
        'Referral tracking dashboard',
        'Compliance reporting',
        'Custom integration options',
      ],
      cta: 'Partner With Us',
      ctaLink: '/contact',
    },
  ];
}
