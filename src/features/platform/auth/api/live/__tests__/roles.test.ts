import { describe, expect, it } from 'vitest';
import { institutionWorkspacesFor, platformRoleFor } from '../roles';

describe('platformRoleFor', () => {
  it('opens the highest-priority platform workspace', () => {
    expect(platformRoleFor(['operations_viewer', 'platform_admin'])).toBe('PLATFORM_ADMIN');
    expect(platformRoleFor(['platform_support'])).toBe('PLATFORM_SUPPORT');
  });

  it('returns null for keys it does not know', () => {
    expect(platformRoleFor([])).toBeNull();
    expect(platformRoleFor(['institution_admin', 'something_new'])).toBeNull();
  });
});

describe('institutionWorkspacesFor', () => {
  it('maps the test-account roles to their workspaces', () => {
    expect(institutionWorkspacesFor(['institution_admin'])).toEqual(['INSTITUTION_ADMIN']);
    expect(institutionWorkspacesFor(['graduate_school_admin'])).toEqual(['GRADUATE_SCHOOL_OFFICER']);
    expect(institutionWorkspacesFor(['graduate_school_staff'])).toEqual(['GRADUATE_SCHOOL_OFFICER']);
    expect(institutionWorkspacesFor(['repository_officer'])).toEqual(['GRADUATE_SCHOOL_OFFICER']);
  });

  it('lists each workspace once, highest priority first', () => {
    expect(institutionWorkspacesFor(['repository_officer', 'graduate_school_staff', 'institution_admin'])).toEqual([
      'INSTITUTION_ADMIN',
      'GRADUATE_SCHOOL_OFFICER',
    ]);
  });

  it('gives no officer workspace to plain members', () => {
    expect(institutionWorkspacesFor([])).toEqual([]);
    expect(institutionWorkspacesFor(['unknown_role'])).toEqual([]);
  });
});
