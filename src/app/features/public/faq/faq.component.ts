import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PublicHeroComponent } from '../../../shared/components/public/public-hero/public-hero.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [RouterLink, PublicHeroComponent, IconComponent],
  template: `
    <app-public-hero
      variant="faq"
      kicker="Support"
      badge="Help centre"
      title="Frequently asked questions"
      lead="Everything you need to know about searching, booking, and consulting on Doconnect — from scheduling to privacy."
      [infoCards]="heroInfo"
      [highlights]="heroHighlights"
    />

    <section class="ui-public-section">
      <div class="ui-public-container grid gap-10 lg:grid-cols-12">
        <aside class="lg:col-span-4">
          <div class="ui-card ui-card-body sticky top-24">
            <h3 class="font-semibold text-content">Categories</h3>
            <ul class="mt-4 space-y-2">
              @for (cat of categories; track cat) {
                <li class="flex items-center gap-2 text-sm text-content-muted">
                  <app-icon name="chevron-down" [size]="14" className="-rotate-90 ui-icon-accent" />
                  {{ cat }}
                </li>
              }
            </ul>
            <a routerLink="/contact" class="ui-btn-secondary mt-8 w-full">Still need help?</a>
          </div>
        </aside>
        <div class="space-y-3 lg:col-span-8">
          @for (item of faqs; track item.q; let i = $index) {
            <div class="ui-card overflow-hidden">
              <button
                type="button"
                class="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-medium text-content"
                (click)="toggle(i)"
              >
                {{ item.q }}
                <app-icon
                  name="chevron-down"
                  [size]="18"
                  [className]="'shrink-0 text-content-muted transition-transform ' + (open() === i ? 'rotate-180' : '')"
                />
              </button>
              @if (open() === i) {
                <div class="border-t border-border px-6 py-5 text-sm leading-relaxed text-content-secondary">{{ item.a }}</div>
              }
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class FaqComponent {
  readonly open = signal<number | null>(0);

  readonly heroHighlights = [
    { icon: 'calendar', text: 'Booking & scheduling' },
    { icon: 'shield', text: 'Privacy & security' },
    { icon: 'credit-card', text: 'Payments & refunds' },
  ];

  readonly heroInfo = [
    { icon: 'search', title: 'Finding doctors', subtitle: 'Search and filter tips' },
    { icon: 'video', title: 'Consultations', subtitle: 'What to expect' },
    { icon: 'mail', title: 'Still need help?', subtitle: 'Contact our care team' },
  ];

  readonly categories = ['Booking & scheduling', 'Consultations', 'Payments', 'Privacy & security', 'For doctors'];

  readonly faqs = [
    { q: 'How do I search for a doctor?', a: 'Use the Find Doctors page to filter by speciality, service type, country, and city. You can also browse speciality chips for quick access to experts in your field of need.' },
    { q: 'How far in advance can I book?', a: 'Appointments are available from 48 hours after you initiate booking. This allows time to upload medical reports and for the doctor to review your case.' },
    { q: 'What types of medical services are available?', a: 'Doconnect offers video consultations, second opinions, MDT reviews, chronic care follow-up, and B2B radiotherapy planning for hospitals.' },
    { q: 'What is the cancellation policy?', a: 'Cancellations more than 48 hours before the appointment receive a 75% refund. Within 48 hours, no refund is issued. Patients cannot cancel within 24 hours of the appointment.' },
    { q: 'Are consultations recorded?', a: 'Yes, all video consultations are recorded for medical records. Recordings are accessible for 90 days to you, your doctor, and platform administrators.' },
    { q: 'Can I use health insurance?', a: 'Direct payment via Stripe is supported in v1. Health insurance integration is planned for a future release.' },
    { q: 'How are doctors verified?', a: 'All doctors undergo email and mobile verification, admin profile approval, and must provide professional registration numbers (GMC, MCI, AHPRA, etc.).' },
    { q: 'Can I see doctors from other countries?', a: 'Yes. By default we show doctors in your country, but you can filter by any country in our network or view all available specialists.' },
  ];

  toggle(i: number): void {
    this.open.set(this.open() === i ? null : i);
  }
}
