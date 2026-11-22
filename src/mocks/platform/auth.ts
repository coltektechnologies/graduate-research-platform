/** Sample invitation used by the invitation screens. */
export interface MockInvitation {
  token: string;
  institutionId: string;
  email: string;
  name: string;
  roleLabel: string;
  scope: string;
  expired: boolean;
}

export const MOCK_INVITATIONS: MockInvitation[] = [
  {
    token: 'inv-uenr-2026',
    institutionId: 'inst_uenr',
    email: 'samuel.owusu@uenr.edu.gh',
    name: 'Dr. Samuel Owusu',
    roleLabel: 'Internal Supervisor',
    scope: 'Computer Science',
    expired: false,
  },
  {
    token: 'inv-uenr-expired',
    institutionId: 'inst_uenr',
    email: 'akua.mensah@uenr.edu.gh',
    name: 'Akua Mensah',
    roleLabel: 'Graduate School Staff',
    scope: 'Graduate School',
    expired: true,
  },
];

/** Tenant accounts whose access is paused. Signing in with these shows the access screen. */
export const MOCK_SUSPENDED_EMAILS: string[] = ['kojo.asare@uenr.edu.gh'];

/** Tenant shown on the institution sign-in page when no tenant is given. */
export const DEFAULT_TENANT_KEY = 'uenr';
