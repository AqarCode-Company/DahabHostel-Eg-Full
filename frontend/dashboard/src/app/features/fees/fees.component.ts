import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api/api.service';
import { FeeGroup } from '../../core/api/models';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';

@Component({
  selector: 'app-fees',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      eyebrow="Content"
      title="Fees and prices"
      subtitle="The price tables the website shows for trips and services. Edit them in the website admin; this view is read-only.">
      <button class="btn-secondary h-10" (click)="fetch()" [disabled]="loading()">
        <i class="pi pi-refresh mr-2 text-xs" [class.animate-spin]="loading()"></i>
        Refresh
      </button>
    </app-page-header>

    <p
      *ngIf="error()"
      class="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 px-4 py-3 text-sm text-rose-800">
      <i class="pi pi-exclamation-triangle"></i>
      <span class="min-w-0 flex-1">{{ error() }}</span>
      <button class="btn-secondary h-9" (click)="fetch()">Try again</button>
    </p>

    <div *ngIf="loading()" class="space-y-4">
      <div *ngFor="let placeholder of [1, 2]" class="dashboard-card h-40 animate-pulse"></div>
    </div>

    <div *ngIf="!loading()" class="space-y-4">
      <section *ngFor="let group of groups()" class="dashboard-card p-0">
        <header class="border-b border-[var(--line)] px-4 py-4 sm:px-5">
          <h2 class="text-sm font-semibold text-[var(--ink)]">{{ group.groupName }}</h2>
          <p *ngIf="group.tagline" class="mt-0.5 text-xs text-[var(--ink-muted)]">{{ group.tagline }}</p>
          <p *ngIf="group.note" class="mt-1 text-[11px] text-[var(--ink-muted)]">{{ group.note }}</p>
        </header>

        <div class="overflow-x-auto">
          <table class="data-table w-full min-w-[24rem] border-collapse text-sm">
            <thead>
              <tr>
                <th class="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Service
                </th>
                <th class="px-4 py-2.5 text-right text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Price
                </th>
                <th class="w-24 px-4 py-2.5 text-right text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Add-on
                </th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of group.items" class="border-t border-[var(--line)]">
                <td class="px-4 py-2.5 text-[var(--ink)]">{{ item.siteName }}</td>
                <td class="px-4 py-2.5 text-right font-medium text-[var(--ink)]">{{ item.price }}</td>
                <td class="px-4 py-2.5 text-right">
                  <span
                    *ngIf="item.isAddon"
                    class="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] text-[var(--ink-muted)]">
                    add-on
                  </span>
                  <span *ngIf="!item.isAddon" class="text-[var(--ink-muted)]">—</span>
                </td>
              </tr>
              <tr *ngIf="group.items.length === 0">
                <td colspan="3" class="px-4 py-8 text-center text-xs text-[var(--ink-muted)]">
                  This group has no prices yet.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <p *ngIf="groups().length === 0" class="dashboard-card text-center text-sm text-[var(--ink-muted)]">
        No fee groups are configured.
      </p>
    </div>
  `,
})
export class FeesComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly groups = signal<FeeGroup[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.fetch();
  }

  fetch(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.fees().subscribe({
      next: (groups) => {
        this.groups.set(groups);
        this.loading.set(false);
      },
      error: (error) => {
        this.groups.set([]);
        this.error.set(`Could not load fees (HTTP ${error?.status ?? 'unknown'}).`);
        this.loading.set(false);
      },
    });
  }
}
