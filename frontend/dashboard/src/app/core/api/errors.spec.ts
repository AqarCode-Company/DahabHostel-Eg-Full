import { HttpErrorResponse } from '@angular/common/http';
import { apiErrorMessage } from './errors';

describe('apiErrorMessage', () => {
  it('uses the API problem detail when there is one', () => {
    const error = new HttpErrorResponse({
      status: 409,
      error: { detail: 'The last administrator cannot be demoted.' },
    });
    expect(apiErrorMessage(error, 'Could not change the role')).toBe(
      'The last administrator cannot be demoted.',
    );
  });

  it('joins validation messages', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: { errors: { role: ['Role must be guest, staff or admin.'] } },
    });
    expect(apiErrorMessage(error, 'Could not change the role')).toContain('guest, staff or admin');
  });

  it('explains an unreachable API instead of showing status 0', () => {
    const error = new HttpErrorResponse({ status: 0 });
    expect(apiErrorMessage(error, 'Could not load')).toContain('not answering');
  });

  it('falls back to the status code', () => {
    const error = new HttpErrorResponse({ status: 500 });
    expect(apiErrorMessage(error, 'Could not load rooms')).toBe('Could not load rooms (HTTP 500).');
  });
});
