import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

export interface RuntimeConfig {
  apiBaseUrl: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  mediaBaseUrl: string;
}

/**
 * Reads runtime-config.json (copied from src/assets) once at start-up. A missing or partial file
 * falls back to the values compiled into environment.ts, so a static build can
 * be re-pointed at another API without being rebuilt.
 */
@Injectable({ providedIn: 'root' })
export class ConfigService {
  private config: RuntimeConfig = { ...environment };

  get apiBaseUrl(): string {
    return this.config.apiBaseUrl.replace(/\/+$/, '');
  }

  get supabaseUrl(): string {
    return this.config.supabaseUrl.replace(/\/+$/, '');
  }

  get supabaseAnonKey(): string {
    return this.config.supabaseAnonKey;
  }

  /**
   * The API stores image paths relative to the website (for example
   * /images/tours--terrace.webp). The console runs on another origin, so they
   * are resolved against the website's own host.
   */
  mediaUrl(path: string | null | undefined): string {
    if (!path) {
      return '';
    }
    if (/^https?:\/\//i.test(path)) {
      return path;
    }
    return `${this.config.mediaBaseUrl.replace(/\/+$/, '')}${path.startsWith('/') ? '' : '/'}${path}`;
  }

  async load(): Promise<void> {
    try {
      const response = await fetch('runtime-config.json', { cache: 'no-store' });
      if (!response.ok) {
        return;
      }
      const file = (await response.json()) as Partial<RuntimeConfig>;
      this.config = {
        apiBaseUrl: file.apiBaseUrl || this.config.apiBaseUrl,
        supabaseUrl: file.supabaseUrl || this.config.supabaseUrl,
        supabaseAnonKey: file.supabaseAnonKey || this.config.supabaseAnonKey,
        mediaBaseUrl: file.mediaBaseUrl || this.config.mediaBaseUrl,
      };
    } catch {
      // No runtime config: the compiled defaults are the answer.
    }
  }
}
