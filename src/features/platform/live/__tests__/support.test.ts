import { describe, expect, it } from 'vitest';
import { toTicket } from '../support';

type Ticket = Parameters<typeof toTicket>[0];
type History = NonNullable<Parameters<typeof toTicket>[1]>;

const ticket: Ticket = {
  id: 't-1',
  reference: '7a1c0d2e-0000-4000-8000-00000000abcd',
  revision: 3,
  state: 'waiting_on_user',
  subject: 'Cannot upload thesis',
  category: 'technical',
  area: null,
  urgency: 'urgent',
  createdAt: '2026-12-01T10:00:00.000Z',
  queue: 'institution',
};

const history: History = [
  { id: 'h-1', actorKind: 'requester', action: 'created', body: 'The upload stops at 90%.', visibility: 'shared', occurredAt: '2026-12-01T10:00:00.000Z' },
  { id: 'h-2', actorKind: 'institution', action: 'message', body: null, visibility: 'institution', occurredAt: '2026-12-01T11:00:00.000Z' },
  { id: 'h-3', actorKind: 'institution', action: 'escalate', body: null, visibility: 'shared', occurredAt: '2026-12-01T12:00:00.000Z' },
];

describe('toTicket', () => {
  it('maps backend fields to the screen model', () => {
    const view = toTicket(ticket, history, 'inst-1');
    expect(view).toMatchObject({
      id: 't-1',
      reference: 'GL-SUP-00ABCD',
      institutionId: 'inst-1',
      title: 'Cannot upload thesis',
      summary: 'The upload stops at 90%.',
      category: 'technical',
      priority: 'high',
      status: 'awaiting_institution',
      assignee: null,
    });
  });

  it('keeps messages and actions apart, hiding institution-only text', () => {
    const view = toTicket(ticket, history);
    expect(view.messages.map((item) => item.id)).toEqual(['h-1', 'h-2']);
    expect(view.messages[1]?.body).toBe('Institution-only message');
    expect(view.investigation.map((item) => item.id)).toEqual(['h-3']);
  });

  it('uses safe defaults when the backend leaves fields empty', () => {
    const view = toTicket({ ...ticket, subject: null, urgency: 'normal', state: 'open' });
    expect(view.title).toBe('Support request');
    expect(view.summary).toBe('');
    expect(view.priority).toBe('normal');
    expect(view.status).toBe('new');
  });
});
