import { describe, expect, it } from 'vitest';
import { showsChat } from '../chatPages';

describe('showsChat', () => {
  it.each(['/', '/product', '/how-it-works', '/universities', '/repository', '/security', '/about', '/about/', '/sign-in', '/forgot-password', '/forgot-password/sent'])(
    'shows the chat on %s',
    (path) => {
      expect(showsChat(path)).toBe(true);
    },
  );

  it.each(['/reset-password', '/invitation', '/examiner-invitation', '/platform/sign-in', '/app', '/app/admin/users', '/design-system'])(
    'hides the chat on %s',
    (path) => {
      expect(showsChat(path)).toBe(false);
    },
  );
});
