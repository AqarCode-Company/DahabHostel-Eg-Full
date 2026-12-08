import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api/api.service';
import { apiErrorMessage } from '../../core/api/errors';
import { BlogPost, BlogPostWrite } from '../../core/api/models';
import { DataTableComponent, TableColumn } from '../../shared/data-table/data-table.component';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { FormField, RecordFormComponent } from '../../shared/ui/record-form.component';

const POST_FIELDS: FormField[] = [
  { key: 'title', label: 'Title', type: 'text', required: true, full: true },
  {
    key: 'slug',
    label: 'Slug',
    type: 'text',
    required: true,
    hint: 'Lowercase letters, numbers and dashes. Used in the post URL.',
  },
  { key: 'publishedAt', label: 'Publish date', type: 'date' },
  { key: 'imageUrl', label: 'Cover image', type: 'text', full: true, hint: '/images/... or a full https URL.' },
  { key: 'excerpt', label: 'Excerpt', type: 'textarea', full: true },
  { key: 'content', label: 'Article', type: 'textarea', full: true },
  { key: 'isPublished', label: 'Published on the website', type: 'checkbox' },
];

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [CommonModule, DataTableComponent, PageHeaderComponent, RecordFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      eyebrow="Content"
      title="Blog posts"
      subtitle="Articles the website publishes. Drafts stay off the public blog until they are published.">
      <button class="btn-primary h-10" (click)="startCreate()">
        <i class="pi pi-plus mr-2 text-xs"></i>
        New post
      </button>
      <button class="btn-secondary h-10" (click)="fetch()" [disabled]="loading()">
        <i class="pi pi-refresh mr-2 text-xs" [class.animate-spin]="loading()"></i>
        Refresh
      </button>
    </app-page-header>

    <p
      *ngIf="notice()"
      class="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-3 text-sm"
      [ngClass]="
        noticeIsError()
          ? 'border-rose-200 bg-rose-50/70 text-rose-800'
          : 'border-[var(--brand)]/30 bg-[var(--brand-soft)] text-[var(--brand-dark)]'
      ">
      <i [class]="noticeIsError() ? 'pi pi-exclamation-triangle' : 'pi pi-check-circle'"></i>
      <span class="min-w-0 flex-1">{{ notice() }}</span>
      <button class="btn-secondary h-9" (click)="notice.set(null)">Dismiss</button>
    </p>

    <app-data-table
      [columns]="columns"
      [rows]="rows()"
      [loading]="loading()"
      [error]="error()"
      emptyTitle="No posts yet"
      emptyText="Write the first one with New post."
      (retry)="fetch()">
      <ng-template #rowActions let-row>
        <div class="flex items-center justify-end gap-1.5">
          <button class="btn-secondary h-8 px-2.5 text-xs" (click)="startEdit(row['id'])" aria-label="Edit post">
            <i class="pi pi-pencil text-[11px]"></i>
          </button>
          <button
            *ngIf="pendingDelete() !== row['id']"
            class="btn-secondary h-8 px-2.5 text-xs text-rose-700"
            (click)="pendingDelete.set(row['id'])"
            aria-label="Delete post">
            <i class="pi pi-trash text-[11px]"></i>
          </button>
          <ng-container *ngIf="pendingDelete() === row['id']">
            <button class="btn-primary h-8 px-2.5 text-xs" (click)="remove(row['id'], row['title'])">Delete</button>
            <button class="btn-secondary h-8 px-2.5 text-xs" (click)="pendingDelete.set(null)">Cancel</button>
          </ng-container>
        </div>
      </ng-template>
    </app-data-table>

    <app-record-form
      *ngIf="formOpen()"
      [title]="editingId() === null ? 'New blog post' : 'Edit blog post'"
      [fields]="fields"
      [model]="formModel()"
      [saving]="formSaving()"
      [error]="formError()"
      [submitLabel]="editingId() === null ? 'Create post' : 'Save post'"
      (saved)="save($event)"
      (closed)="closeForm()" />
  `,
})
export class BlogComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly fields = POST_FIELDS;
  readonly columns: TableColumn[] = [
    { key: 'title', label: 'Title', width: 'min-w-[16rem]' },
    { key: 'slug', label: 'Slug', width: 'min-w-[12rem]', hideOnMobile: true },
    { key: 'state', label: 'State', type: 'badge', width: 'w-28' },
    { key: 'publishedAt', label: 'Published', type: 'date', hideOnMobile: true },
    { key: 'updatedAt', label: 'Updated', type: 'date' },
  ];

  readonly posts = signal<BlogPost[]>([]);
  readonly rows = signal<Record<string, unknown>[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly notice = signal<string | null>(null);
  readonly noticeIsError = signal(false);
  readonly pendingDelete = signal<unknown>(null);

  readonly formOpen = signal(false);
  readonly formModel = signal<Record<string, unknown>>({});
  readonly formSaving = signal(false);
  readonly formError = signal<string | null>(null);
  readonly editingId = signal<number | null>(null);

  ngOnInit(): void {
    this.fetch();
  }

  fetch(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.blogPosts().subscribe({
      next: (posts) => {
        this.posts.set(posts);
        this.rows.set(
          posts.map((post: BlogPost) => ({
            id: post.id,
            title: post.title,
            slug: post.slug,
            state: post.isPublished ? { text: 'Published', tone: 'positive' } : { text: 'Draft', tone: 'neutral' },
            publishedAt: post.publishedAt,
            updatedAt: post.updatedAt,
          })),
        );
        this.loading.set(false);
      },
      error: (error) => {
        this.posts.set([]);
        this.rows.set([]);
        this.error.set(apiErrorMessage(error, 'Could not load blog posts'));
        this.loading.set(false);
      },
    });
  }

  startCreate(): void {
    this.editingId.set(null);
    this.formModel.set({
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      imageUrl: '',
      isPublished: false,
      publishedAt: '',
    });
    this.formError.set(null);
    this.formOpen.set(true);
  }

  startEdit(id: number): void {
    const post = this.posts().find((item) => item.id === id);
    if (!post) {
      return;
    }
    this.editingId.set(id);
    this.formModel.set({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt ?? '',
      content: post.content ?? '',
      imageUrl: post.imageUrl ?? '',
      isPublished: post.isPublished === true,
      publishedAt: post.publishedAt ? post.publishedAt.slice(0, 10) : '',
    });
    this.formError.set(null);
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.formSaving.set(false);
  }

  save(model: Record<string, unknown>): void {
    const publishedAt = model['publishedAt'] ? new Date(String(model['publishedAt'])).toISOString() : null;
    const body: BlogPostWrite = {
      title: String(model['title'] ?? ''),
      slug: String(model['slug'] ?? ''),
      excerpt: String(model['excerpt'] ?? ''),
      content: String(model['content'] ?? ''),
      imageUrl: String(model['imageUrl'] ?? ''),
      isPublished: model['isPublished'] === true,
      publishedAt,
    };

    const id = this.editingId();
    this.formSaving.set(true);
    this.formError.set(null);
    const request = id === null ? this.api.createBlogPost(body) : this.api.updateBlogPost(id, body);
    request.subscribe({
      next: () => {
        this.formSaving.set(false);
        this.formOpen.set(false);
        this.noticeIsError.set(false);
        this.notice.set(id === null ? `Post "${body.title}" created.` : `Post "${body.title}" saved.`);
        this.fetch();
      },
      error: (error) => {
        this.formSaving.set(false);
        this.formError.set(apiErrorMessage(error, 'Could not save the post'));
      },
    });
  }

  remove(id: unknown, title: unknown): void {
    this.api.deleteBlogPost(Number(id)).subscribe({
      next: () => {
        this.pendingDelete.set(null);
        this.noticeIsError.set(false);
        this.notice.set(`Post "${title}" deleted.`);
        this.fetch();
      },
      error: (error) => {
        this.noticeIsError.set(true);
        this.notice.set(apiErrorMessage(error, 'Could not delete the post'));
      },
    });
  }
}
