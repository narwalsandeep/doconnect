import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../../core/services/toast.service';
import { SelectComponent, SelectOption } from '../../../shared/components/select/select.component';
import { PublicHeroComponent } from '../../../shared/components/public/public-hero/public-hero.component';
import { SAMPLE_CONTACT } from '../../../core/config/sample-data.config';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, SelectComponent, PublicHeroComponent, IconComponent],
  template: `
    <app-public-hero
      variant="contact"
      kicker="Get in touch"
      badge="We're here for you"
      title="We're here to help with your care journey."
      lead="Whether you need help finding a specialist, booking a consultation, or exploring hospital partnerships — our team responds within one business day."
      [infoCards]="heroInfo"
      [highlights]="heroHighlights"
    />

    <section class="ui-public-section -mt-10 pt-0">
      <div class="ui-public-container grid gap-10 lg:grid-cols-12">
        <div class="lg:col-span-5">
          <div class="ui-card ui-card-body space-y-8">
            <div>
              <h2 class="text-lg font-semibold text-content">Contact channels</h2>
              <p class="mt-2 text-sm leading-relaxed text-content-muted">
                Reach us by email, phone, or the form — whichever suits you best.
              </p>
            </div>
            @for (channel of channels; track channel.label) {
              <div class="flex gap-4">
                <div class="ui-service-tile-icon shrink-0">
                  <app-icon [name]="channel.icon" [size]="20" className="ui-icon-accent" />
                </div>
                <div>
                  <p class="text-sm font-semibold text-content">{{ channel.label }}</p>
                  <p class="mt-1 text-sm text-content-muted">{{ channel.value }}</p>
                  <p class="mt-1 text-xs text-content-muted">{{ channel.note }}</p>
                </div>
              </div>
            }
            <div class="rounded-card border border-border bg-surface-secondary p-5">
              <p class="text-xs font-semibold uppercase tracking-wide text-content-muted">Office hours</p>
              <p class="mt-2 text-sm text-content-secondary">Mon – Fri, 9:00 – 18:00 GMT</p>
              <p class="mt-1 text-xs text-content-muted">Emergency medical issues: call 999 or your local emergency number.</p>
            </div>
          </div>
        </div>

        <div class="lg:col-span-7">
          <div class="ui-search-panel ui-search-panel-elevated">
            <div class="ui-search-panel-header">
              <div class="flex items-center gap-3">
                <div class="ui-search-panel-icon">
                  <app-icon name="mail" [size]="18" className="ui-icon-inherit" />
                </div>
                <div>
                  <h2 class="text-lg font-semibold text-content">Send a message</h2>
                  <p class="text-sm text-content-muted">We'll get back to you within 24 hours</p>
                </div>
              </div>
            </div>
            <form class="space-y-5" [formGroup]="form" (ngSubmit)="submit()">
              <div class="grid gap-5 sm:grid-cols-2">
                <div class="ui-search-field">
                  <label class="ui-search-label">First name</label>
                  <input class="ui-input" formControlName="firstName" placeholder="Jane" />
                </div>
                <div class="ui-search-field">
                  <label class="ui-search-label">Last name</label>
                  <input class="ui-input" formControlName="lastName" placeholder="Smith" />
                </div>
              </div>
              <div class="ui-search-field">
                <label class="ui-search-label">Email</label>
                <input type="email" class="ui-input" formControlName="email" placeholder="you@example.com" />
              </div>
              <app-select label="Subject" formControlName="subject" [options]="subjectOptions" />
              <div class="ui-search-field">
                <label class="ui-search-label">Message</label>
                <textarea class="ui-input min-h-[140px]" formControlName="message" placeholder="Tell us how we can help…"></textarea>
              </div>
              <button type="submit" class="ui-btn-primary w-full py-3" [disabled]="form.invalid">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>

    <section class="ui-public-section-muted">
      <div class="ui-public-container text-center">
        <p class="ui-public-kicker">Prefer self-service?</p>
        <h2 class="mt-2 text-2xl font-semibold text-content">Find answers or book directly</h2>
        <p class="mx-auto mt-3 max-w-xl text-content-muted">Browse our FAQ or search verified specialists and book online in minutes.</p>
        <div class="mt-8 flex flex-wrap justify-center gap-3">
          <a routerLink="/faq" class="ui-btn-secondary px-6 py-3">View FAQ</a>
          <a routerLink="/find-doctors" class="ui-btn-primary px-6 py-3">Find Doctors</a>
        </div>
      </div>
    </section>
  `,
})
export class ContactComponent {
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly heroHighlights = [
    { icon: 'clock', text: 'Response within 24 hours' },
    { icon: 'phone', text: 'Mon–Fri, 9am–6pm GMT' },
    { icon: 'heart', text: 'Dedicated care team' },
  ];

  readonly heroInfo = [
    { icon: 'search', title: 'Find a doctor', subtitle: 'Help choosing a specialist' },
    { icon: 'calendar', title: 'Book a consultation', subtitle: 'Scheduling assistance' },
    { icon: 'building-2', title: 'Partnerships', subtitle: 'Hospital integrations' },
  ];

  readonly channels = [
    { icon: 'mail', label: 'Email', value: SAMPLE_CONTACT.email, note: 'General enquiries & support' },
    { icon: 'phone', label: 'Phone', value: SAMPLE_CONTACT.phone, note: SAMPLE_CONTACT.phoneHours },
    { icon: 'map-pin', label: 'Office', value: SAMPLE_CONTACT.address, note: 'Sample address for demo only' },
    { icon: 'building-2', label: 'Partnerships', value: SAMPLE_CONTACT.partnershipsEmail, note: 'Hospitals & clinic integrations' },
  ];

  readonly subjectOptions: SelectOption[] = [
    { value: 'General Enquiry', label: 'General Enquiry' },
    { value: 'Find a Doctor', label: 'Find a Doctor' },
    { value: 'Tele Consultation', label: 'Tele Consultation' },
    { value: 'Remote Radiotherapy Planning', label: 'Remote Radiotherapy Planning' },
    { value: 'Partnership', label: 'Partnership' },
  ];

  readonly form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    subject: ['General Enquiry'],
    message: ['', Validators.required],
  });

  submit(): void {
    this.toast.success('Message sent! We will respond within 24 hours.');
    this.form.reset({ subject: 'General Enquiry' });
  }
}
