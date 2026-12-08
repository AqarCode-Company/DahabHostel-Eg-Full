import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api/api.service';
import { BlogPost } from '../../core/api/models';
import { DataTableComponent, TableColumn } from '../../shared/data-table/data-table.component';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [CommonModule, DataTableComponent, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      eyebrow="Content"
      title="Blog posts"
      subtitle="Articles the website publishes. Drafts stay off the public blog until they are published.">
      <button class="btn-secondary h-10" (click)="fetch()" [disabled]="loading()">
        <i class="pi pi-refresh mr-2 text-xs" [class.animate-spin]="loading()"></i>
        Refresh
      </button>
    </app-page-header>

    <app-data-table
      [columns]="columns"
      [rows]="rows()"
      [loading]="loading()"
      [error]="error()"
      emptyTitle="No posts yet"
      emptyText="Posts written in the website's blog editor appear here."
      (retry)="fetch()">
      <ng-template #rowActions let-row>
        <a
          class="btn-secondary h-8 px-2.5 text-xs"
          [href]="'https://dahabhostel.com/blog/' + row.slug"
          target="_blank"
          rel="noopener"
          aria-label="Open the post on the website">
          <i class="pi pi-external-link text-[11px]"></i>
        </a>
      </ng-template>
    </app-data-table>
  `,
})
export class BlogComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly columns: TableColumn[] = [
    { key: 'title', label: 'Title', width: 'min-w-[16rem]' },
    { key: 'slug', label: 'Slug', width: 'min-w-[12rem]', hideOnMobile: true },
    { key: 'state', label: 'State', type: 'badge', width: 'w-28' },
    { key: 'publishedAt', label: 'Published', type: 'date', hideOnMobile: true },
    { key: 'updatedAt', label: 'Updated', type: 'date' },
  ];

  readonly rows = signal<Record<string, unknown>[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.fetch();
  }

  fetch(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.blogPosts().subscribe({
      next: (posts) => {
        this.rows.set(
          posts.map((post: BlogPost) => ({
            ...post,
            state: {
              text: post.isPublished ? 'Published' : 'Draft',
              tone: post.isPublished ? 'positive' : 'neutral',
            },
          })),
        );
        this.loading.set(false);
      },
      error: (error) => {
        this.rows.set([]);
        this.error.set(`Could not load posts (HTTP ${error?.status ?? 'unknown'}).`);
        this.loading.set(false);
      },
    });
  }
}
