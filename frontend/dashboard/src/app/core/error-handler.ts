import { ErrorHandler, Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

/**
 * Last-resort handler for errors nothing else caught. Screens show their own
 * inline error state with a retry button, so this only keeps the console useful
 * instead of swallowing the detail.
 */
@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  handleError(error: unknown): void {
    if (error instanceof HttpErrorResponse) {
      console.error(`[api] ${error.status} ${error.url ?? ''}`, error.message);
      return;
    }
    console.error('[app]', error);
  }
}
