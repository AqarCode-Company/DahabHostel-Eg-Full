import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div class="min-w-0">
        <p class="eyebrow">{{ eyebrow }}</p>
        <h1 class="page-heading mt-1 text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-[1.75rem]">
          {{ title }}
        </h1>
        <p *ngIf="subtitle" class="mt-1.5 max-w-2xl text-sm text-[var(--ink-muted)]">{{ subtitle }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <ng-content />
      </div>
    </div>
  `,
})
export class PageHeaderComponent {
  @Input({ required: true }) title = '';
  @Input() eyebrow = 'Dahab Hostel';
  @Input() subtitle = '';
}
