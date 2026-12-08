import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="border-t border-[var(--line)] px-4 py-4 text-xs text-[var(--ink-muted)] sm:px-6 xl:px-10">
      <div class="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-2">
        <p>Dahab Hostel admin console</p>
        <p class="flex items-center gap-2">
          <span class="h-1.5 w-1.5 rounded-full bg-[var(--brand)]"></span>
          Requests and content data come live from the hostel API
        </p>
      </div>
    </footer>
  `,
})
export class FooterComponent {}
