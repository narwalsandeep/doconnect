import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../core/services/mock-data.service';
import { ToastService } from '../../../core/services/toast.service';
import { TabsComponent } from '../../../shared/components/tabs/tabs.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { BlogPost } from '../../../core/models';

@Component({
  selector: 'app-blogs',
  standalone: true,
  imports: [FormsModule, TabsComponent, IconComponent],
  template: `
    <div class="ui-portal-page" [class.ui-blog-editor-page]="activeTab() === 'write'">
      <app-tabs class="shrink-0" [tabs]="blogTabs" [active]="activeTab()" (tabChange)="onTabChange($event)" />

      @if (activeTab() === 'posts') {
        <div class="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          @for (blog of myBlogs; track blog.id) {
            <article class="ui-card overflow-hidden">
              <img [src]="blog.image" class="h-40 w-full object-cover" alt="" />
              <div class="ui-card-body">
                <div class="flex items-center justify-between">
                  <span class="ui-badge-success">{{ blog.status }}</span>
                  <span class="text-xs text-content-muted">{{ blog.publishedAt }}</span>
                </div>
                <h3 class="mt-3 font-semibold text-content">{{ blog.title }}</h3>
                <p class="mt-2 line-clamp-2 text-sm text-content-muted">{{ blog.excerpt }}</p>
                <div class="mt-4 flex gap-2">
                  <button type="button" class="ui-btn-secondary flex-1 text-xs" (click)="edit(blog)">Edit</button>
                  <button type="button" class="ui-btn-ghost text-xs text-danger" (click)="remove(blog.id)">Delete</button>
                </div>
              </div>
            </article>
          } @empty {
            <p class="col-span-full ui-card py-16 text-center text-content-muted">No blog posts yet. Switch to Write to create one.</p>
          }
        </div>
      }

      @if (activeTab() === 'write') {
        <form class="ui-blog-editor mt-5" (ngSubmit)="createPost()">
          <div class="ui-blog-editor-toolbar">
            <div>
              <h2 class="text-xl font-semibold tracking-tight text-content">
                {{ editingId ? 'Edit article' : 'Write new article' }}
              </h2>
              <p class="mt-1 text-sm text-content-muted">Full-page editor for long-form medical content</p>
            </div>
            <div class="flex flex-wrap gap-2">
              @if (editingId) {
                <button type="button" class="ui-btn-secondary" (click)="cancelEdit()">Cancel</button>
              }
              <button type="submit" class="ui-btn-primary">
                <app-icon name="pen-line" [size]="16" />
                {{ editingId ? 'Update post' : 'Publish post' }}
              </button>
            </div>
          </div>

          <div class="ui-blog-editor-layout">
            <div class="ui-blog-editor-main">
              <div class="shrink-0">
                <label class="sr-only" for="blog-title">Title</label>
                <input
                  id="blog-title"
                  class="ui-blog-editor-title-input"
                  [(ngModel)]="newPost.title"
                  name="title"
                  required
                  placeholder="Article title"
                />
              </div>

              <div class="shrink-0">
                <label class="ui-label" for="blog-excerpt">Excerpt</label>
                <textarea
                  id="blog-excerpt"
                  class="ui-blog-editor-excerpt"
                  [(ngModel)]="newPost.excerpt"
                  name="excerpt"
                  placeholder="A short summary shown on the blog listing and search results..."
                ></textarea>
                <p class="ui-blog-editor-field-hint">1–2 sentences that introduce your article to patients.</p>
              </div>

              <div class="ui-blog-editor-body">
                <div class="mb-2 flex shrink-0 items-center justify-between gap-3">
                  <label class="ui-label mb-0" for="blog-content">Article body</label>
                  <span class="text-xs tabular-nums text-content-muted">{{ wordCount }} words</span>
                </div>
                <textarea
                  id="blog-content"
                  class="ui-blog-editor-content w-full"
                  [(ngModel)]="newPost.content"
                  name="content"
                  placeholder="Write your full article here. Use clear headings, short paragraphs, and plain language for patients..."
                ></textarea>
              </div>
            </div>

            <aside class="ui-blog-editor-sidebar">
              <div class="ui-blog-editor-sticky-panel min-h-0 flex-1 space-y-5 overflow-y-auto lg:max-h-full">
                <div>
                  <p class="ui-section-title">Cover image</p>
                  @if (newPost.image.trim()) {
                    <img [src]="newPost.image" class="ui-blog-editor-cover-preview mt-3" alt="Cover preview" />
                  } @else {
                    <div class="ui-blog-editor-cover-empty mt-3">
                      <app-icon name="paperclip" [size]="24" className="text-content-muted" />
                      <p class="mt-2 text-xs">No cover image yet</p>
                    </div>
                  }
                  <label class="ui-label mt-4" for="blog-image">Image URL</label>
                  <input
                    id="blog-image"
                    class="ui-input"
                    [(ngModel)]="newPost.image"
                    name="image"
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>

                <div class="ui-divider"></div>

                <div class="grid grid-cols-2 gap-3">
                  <div class="ui-blog-editor-stat">
                    <p class="ui-blog-editor-stat-value">{{ wordCount }}</p>
                    <p class="ui-blog-editor-stat-label">Words</p>
                  </div>
                  <div class="ui-blog-editor-stat">
                    <p class="ui-blog-editor-stat-value">{{ charCount }}</p>
                    <p class="ui-blog-editor-stat-label">Characters</p>
                  </div>
                </div>

                <div class="rounded-button border border-border bg-surface-secondary p-4 text-sm text-content-secondary">
                  <p class="font-medium text-content">Writing checklist</p>
                  <ul class="mt-3 space-y-2">
                    <li class="flex gap-2">
                      <app-icon name="check" [size]="14" className="mt-0.5 shrink-0 text-brand-600" />
                      Use a clear, patient-friendly title
                    </li>
                    <li class="flex gap-2">
                      <app-icon name="check" [size]="14" className="mt-0.5 shrink-0 text-brand-600" />
                      Keep medical advice general — no personal diagnoses
                    </li>
                    <li class="flex gap-2">
                      <app-icon name="check" [size]="14" className="mt-0.5 shrink-0 text-brand-600" />
                      Add a cover image for better engagement
                    </li>
                  </ul>
                </div>

                <button type="submit" class="ui-btn-primary w-full">
                  <app-icon name="pen-line" [size]="16" />
                  {{ editingId ? 'Save changes' : 'Publish article' }}
                </button>
              </div>
            </aside>
          </div>
        </form>
      }
    </div>
  `,
})
export class BlogsComponent implements OnInit {
  readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly doctorId = computed(() => this.auth.currentUser()?.id ?? 'doc-1');
  readonly activeTab = signal('posts');
  editingId = '';

  readonly blogTabs = [
    { id: 'posts', label: 'My Posts', icon: 'book-open' },
    { id: 'write', label: 'Write', icon: 'pen-line' },
  ];

  myBlogs: BlogPost[] = [];
  newPost = { title: '', excerpt: '', content: '', image: '' };

  get wordCount(): number {
    return this.countWords(this.newPost.content);
  }

  get charCount(): number {
    return this.newPost.content.length;
  }

  ngOnInit(): void {
    this.loadBlogs();
  }

  onTabChange(tab: string): void {
    this.activeTab.set(tab);
  }

  loadBlogs(): void {
    this.myBlogs = this.mock.blogs.filter((b) => b.doctorId === this.doctorId());
  }

  createPost(): void {
    if (!this.newPost.title.trim()) {
      this.toast.error('Title is required');
      return;
    }
    const doctor = this.mock.getDoctorById(this.doctorId());
    if (this.editingId) {
      const idx = this.myBlogs.findIndex((b) => b.id === this.editingId);
      if (idx >= 0) {
        this.myBlogs[idx] = { ...this.myBlogs[idx], ...this.newPost };
      }
      this.toast.success('Blog post updated.');
    } else {
      const post: BlogPost = {
        id: 'blog-new-' + Date.now(),
        doctorId: this.doctorId(),
        doctorName: doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : 'Dr. Unknown',
        title: this.newPost.title,
        excerpt: this.newPost.excerpt,
        content: this.newPost.content,
        image: this.newPost.image || 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=400&fit=crop',
        publishedAt: new Date().toISOString().split('T')[0],
        status: 'published',
      };
      this.myBlogs = [post, ...this.myBlogs];
      this.toast.success('Blog post published.');
    }
    this.cancelEdit();
    this.activeTab.set('posts');
  }

  edit(blog: BlogPost): void {
    this.editingId = blog.id;
    this.newPost = { title: blog.title, excerpt: blog.excerpt, content: blog.content, image: blog.image };
    this.activeTab.set('write');
  }

  cancelEdit(): void {
    this.editingId = '';
    this.newPost = { title: '', excerpt: '', content: '', image: '' };
  }

  remove(id: string): void {
    this.myBlogs = this.myBlogs.filter((b) => b.id !== id);
    this.toast.success('Blog post deleted.');
  }

  private countWords(text: string): number {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }
}
