import { ChangeDetectionStrategy, Component, inject, Input, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MockDataService } from '../../../core/services/mock-data.service';
import { PublicHeroComponent } from '../../../shared/components/public/public-hero/public-hero.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { BlogPost } from '../../../core/models';

@Component({
  selector: 'app-public-blog-detail',
  standalone: true,
  imports: [RouterLink, PublicHeroComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (blog) {
      <app-public-hero
        variant="minimal"
        [compact]="true"
        backLink="/blogs"
        backLabel="Back to blog"
        [kicker]="blog.doctorName"
        [title]="blog.title"
      >
        <p class="mt-4 flex items-center gap-2 text-sm text-content-muted">
          <app-icon name="clock" [size]="14" />
          Published {{ blog.publishedAt }}
        </p>
      </app-public-hero>

      <section class="ui-public-section pt-8">
        <div class="ui-public-container grid gap-10 lg:grid-cols-12">
          <article class="lg:col-span-8">
            <img [src]="blog.image" loading="lazy" decoding="async" class="h-72 w-full rounded-card object-cover ring-1 ring-border sm:h-96" alt="" />
            <div class="mt-8 space-y-5 text-base leading-relaxed text-content-secondary">
              <p>{{ blog.content }}</p>
              <p>
                Early detection and personalised treatment plans are crucial in modern healthcare.
                Consult with our verified specialists for guidance tailored to your condition.
              </p>
            </div>
            <div class="mt-10 flex flex-wrap gap-3">
              <a routerLink="/find-doctors" class="ui-btn-primary px-6 py-3">Find a Specialist</a>
              <a routerLink="/contact" class="ui-btn-secondary px-6 py-3">Ask a Question</a>
            </div>
          </article>

          <aside class="space-y-6 lg:col-span-4">
            <div class="ui-card ui-card-body sticky top-24">
              <h2 class="text-sm font-semibold uppercase tracking-wide text-content-muted">More articles</h2>
              <ul class="mt-4 space-y-4">
                @for (item of related; track item.id) {
                  <li>
                    <a [routerLink]="['/blogs', item.id]" class="group block">
                      <p class="text-sm font-medium text-content group-hover:text-brand-600">{{ item.title }}</p>
                      <p class="mt-1 text-xs text-content-muted">{{ item.publishedAt }}</p>
                    </a>
                  </li>
                }
              </ul>
              <a routerLink="/blogs" class="ui-btn-secondary mt-6 w-full">View all posts</a>
            </div>
          </aside>
        </div>
      </section>
    }
  `,
})
export class PublicBlogDetailComponent implements OnInit {
  @Input({ required: true }) id!: string;
  private readonly mock = inject(MockDataService);

  blog?: BlogPost;
  related: BlogPost[] = [];

  ngOnInit(): void {
    this.blog = this.mock.getBlogById(this.id);
    this.related = this.mock.blogs.filter((b) => b.id !== this.id).slice(0, 4);
  }
}
