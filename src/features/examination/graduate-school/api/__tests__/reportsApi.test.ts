import { beforeEach, describe, expect, it, vi } from 'vitest';
import type * as api from '@/shared/api';
import { ApiError, gale, galeAll } from '@/shared/api';
import { getDashboardCounts } from '../reportsApi';

vi.mock('@/shared/api', async (importOriginal) => {
  const actual = await importOriginal<typeof api>();
  return { ...actual, gale: vi.fn(), galeAll: vi.fn() };
});

const forbidden = new ApiError({ status: 403, code: 'FORBIDDEN', message: 'Current institution authority is required' });

beforeEach(() => {
  vi.mocked(gale).mockReset();
  vi.mocked(galeAll).mockReset();
});

describe('getDashboardCounts', () => {
  it('uses the operational report when the role may read it', async () => {
    vi.mocked(gale).mockImplementation((_path, options) =>
      Promise.resolve({
        dataset: options?.query?.dataset,
        total: 1,
        nextCursor: null,
        items: options?.query?.dataset === 'research_cases' ? [{ kind: 'case', status: 'external_review_active', count: 4 }] : [{ kind: 'case', status: 'overdue', count: 2 }],
      }),
    );
    await expect(getDashboardCounts('inst-1')).resolves.toEqual({ stages: { external_review_active: 4 }, attention: { overdue: 2 } });
    expect(galeAll).not.toHaveBeenCalled();
  });

  it('counts the visible cases when reports are forbidden', async () => {
    vi.mocked(gale).mockRejectedValue(forbidden);
    vi.mocked(galeAll).mockResolvedValue([
      { currentStage: 'ready_for_graduate_school', attention: 'normal' },
      { currentStage: 'ready_for_graduate_school', attention: 'needs_attention' },
      { currentStage: 'defense_scheduled', attention: 'normal' },
    ]);
    await expect(getDashboardCounts('inst-1')).resolves.toEqual({
      stages: { ready_for_graduate_school: 2, defense_scheduled: 1 },
      attention: { normal: 2, needs_attention: 1 },
    });
  });

  it('still reports other failures', async () => {
    vi.mocked(gale).mockRejectedValue(new ApiError({ status: 503, code: 'SERVICE_UNAVAILABLE', message: 'Down.' }));
    await expect(getDashboardCounts('inst-1')).rejects.toBeInstanceOf(ApiError);
  });
});
