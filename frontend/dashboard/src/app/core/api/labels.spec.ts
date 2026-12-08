import { requestTypeLabel } from './labels';

describe('requestTypeLabel', () => {
  it('names the API member names the way the hostel speaks', () => {
    expect(requestTypeLabel('tourRequests')).toBe('Tour requests');
    expect(requestTypeLabel('airportPickups')).toBe('Airport pickups');
    expect(requestTypeLabel('contactMessages')).toBe('Messages');
    expect(requestTypeLabel('tour_request')).toBe('Tour request');
  });

  it('leaves an unknown value readable', () => {
    expect(requestTypeLabel('somethingNew')).toBe('somethingNew');
    expect(requestTypeLabel(null)).toBe('Request');
  });
});
