import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BlogPost } from '../../../core/models';
import { MockDataService } from '../../../core/services/mock-data.service';
import { PublicHeroComponent } from '../../../shared/components/public/public-hero/public-hero.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';

@Component({
  selector: 'app-public-blogs',
  standalone: true,
  imports: [RouterLink, PublicHeroComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-public-hero
      variant="blogs"
      kicker="Health insights"
      badge="Expert knowledge"
      title="Expert articles from our specialists"
      lead="Evidence-based guidance on oncology, chronic care, and preventive health — written by verified doctors on the Doconnect network."
      [infoCards]="heroInfo"
      [highlights]="heroHighlights"
      [stats]="heroStats"
    />

    <section class="ui-public-section">
      <div class="ui-public-container">
        <div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          @for (blog of blogs; track blog.id) {
            <a [routerLink]="['/blogs', blog.id]" class="ui-card group overflow-hidden transition-shadow hover:shadow-elevated">
              <img [src]="blog.image" loading="lazy" decoding="async" class="h-52 w-full object-cover" alt="" />
              <div class="p-6">
                <p class="text-xs font-medium uppercase tracking-wide text-brand-600">{{ blog.doctorName }}</p>
                <h2 class="mt-2 text-lg font-semibold text-content group-hover:text-brand-700">{{ blog.title }}</h2>
                <p class="mt-3 line-clamp-3 text-sm leading-relaxed text-content-muted">{{ blog.excerpt }}</p>
                <p class="mt-4 flex items-center gap-1.5 text-xs text-content-muted">
                  <app-icon name="clock" [size]="12" />
                  {{ blog.publishedAt }}
                </p>
              </div>
            </a>
          }
        </div>
      </div>
    </section>

    <section class="ui-public-section-muted">
      <div class="ui-public-container text-center">
        <h2 class="text-2xl font-semibold text-content">Need personalised medical advice?</h2>
        <p class="mx-auto mt-3 max-w-xl text-content-muted">Search verified specialists and book a secure video consultation.</p>
        <div class="mt-8 flex flex-wrap justify-center gap-3">
          <a routerLink="/find-doctors" class="ui-btn-primary px-8 py-3">Find a Doctor</a>
          <a routerLink="/services" class="ui-btn-secondary px-8 py-3">View Services</a>
        </div>
      </div>
    </section>
  `,
})
export class PublicBlogsComponent {
  readonly blogs: BlogPost[] = inject(MockDataService).blogs;

  readonly heroStats = [
    { value: `${this.blogs.length}`, label: 'Published articles' },
    { value: '8+', label: 'Contributing doctors' },
    { value: 'Weekly', label: 'New content' },
  ];

  readonly heroHighlights = [
    { icon: 'badge-check', text: 'Doctor-authored' },
    { icon: 'book-open', text: 'Evidence-based' },
    { icon: 'heart', text: 'Patient-focused' },
  ];

  readonly heroInfo = [
    { icon: 'activity', title: 'Oncology', subtitle: 'Cancer care insights' },
    { icon: 'heart', title: 'Chronic care', subtitle: 'Long-term management' },
    { icon: 'shield', title: 'Prevention', subtitle: 'Proactive health tips' },
  ];
}
