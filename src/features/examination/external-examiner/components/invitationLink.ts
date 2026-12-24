/*
 * The invitation email carries the invitation id and a one-time token. The
 * token is read once from the link (after "#" or "?"), removed from the
 * address bar and kept for this tab only, so the examiner can sign in and
 * come back without the token appearing in history.
 */

const STORE = 'gale.examiner-invitations';

type Stored = Record<string, string>;

const read = (): Stored => {
  try {
    return JSON.parse(sessionStorage.getItem(STORE) ?? '{}') as Stored;
  } catch {
    return {};
  }
};

const write = (value: Stored) => {
  try {
    sessionStorage.setItem(STORE, JSON.stringify(value));
  } catch {
    // Without storage the examiner simply opens the emailed link again.
  }
};

const first = (params: URLSearchParams[], names: string[]): string | null => {
  for (const source of params) {
    for (const name of names) {
      const value = source.get(name);
      if (value) return value;
    }
  }
  return null;
};

/** Reads the invitation from the current address, falling back to one remembered in this tab. */
export function readInvitationLink(): { invitationId: string | null; token: string | null } {
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const query = new URLSearchParams(window.location.search);
  const invitationId = first([hash, query], ['invitation', 'invitationId', 'id']);
  const linkToken = first([hash, query], ['token']);
  const stored = read();

  if (invitationId && linkToken) {
    write({ ...stored, [invitationId]: linkToken });
    // Keep only the invitation id in the address bar.
    window.history.replaceState(null, '', `${window.location.pathname}?invitation=${encodeURIComponent(invitationId)}`);
    return { invitationId, token: linkToken };
  }
  return { invitationId, token: invitationId ? (stored[invitationId] ?? null) : null };
}

/** Invitation ids this tab holds a token for. */
export const rememberedInvitations = (): string[] => Object.keys(read());

export function forgetInvitation(invitationId: string) {
  const stored = read();
  delete stored[invitationId];
  write(stored);
}
