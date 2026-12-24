import { describe, expect, it } from 'vitest';
import { pageLimit } from '../pageLimit';

describe('pageLimit', () => {
  it('stays within 50 for the lists the backend caps at 50', () => {
    for (const path of ['/audit', '/audit/evt-1', '/notifications', '/reports/operational', '/reports/management', '/support/tickets', '/support/tickets/t-1', '/support-access/requests']) {
      expect(pageLimit(path)).toBe(50);
    }
  });

  it('uses 100 elsewhere', () => {
    for (const path of ['/research-cases', '/students', '/platform/audit', '/notifications/n-1/read', '/institution-users']) {
      expect(pageLimit(path)).toBe(100);
    }
  });
});
