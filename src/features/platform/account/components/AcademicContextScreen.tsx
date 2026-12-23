import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ROLE_HOME } from '@/app/layouts/navigation';
import { PATHS } from '@/app/router/paths';
import { Button, Card, EmptyState, Panel, QueryView, StatusBadge } from '@/shared/components/ui';
import { isPlatformRole } from '@/shared/config/roles';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { AcademicContext } from '@/shared/types/platform';
import { cn } from '@/shared/utils/cn';
import { staggerStyle } from '@/shared/utils/stagger';
import { isCurrentContext, switchAcademicContext } from '@/features/platform/account/api/accountApi';
import { ACCOUNT_TEXT } from '@/features/platform/account/content/account';
import { useAcademicContexts } from '@/features/platform/account/hooks';

const TEXT = ACCOUNT_TEXT.contexts;

/**
 * Shows the institution contexts the user is authorized for.
 * One context is shown on its own; two or more can be switched between.
 * Students keep their single institution context.
 */
export function AcademicContextScreen() {
  const user = useCurrentUser();
  const contexts = useAcademicContexts(user);
  const toast = useToast();
  const switcher = useMutation(switchAcademicContext);
  const [switchingId, setSwitchingId] = useState<string | null>(null);
  const navigate = useNavigate();

  if (isPlatformRole(user.role)) return <Navigate to={PATHS.account.profile} replace />;

  const isStudent = user.role === 'STUDENT';

  const onSwitch = async (context: AcademicContext) => {
    setSwitchingId(context.id);
    try {
      const next = await switcher.mutate(user, context);
      toast.success(TEXT.switched(context.institutionShortName), TEXT.switchedDetail);
      if (next.role !== user.role) void navigate(ROLE_HOME[next.role]);
    } finally {
      setSwitchingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Panel tone="info" size="sm" title={TEXT.boundaryTitle}>
        {TEXT.boundaryText}
      </Panel>

      <QueryView
        query={contexts}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="layers" title={TEXT.noneTitle} description={TEXT.noneText} />}
      >
        {(list) => {
          const canSwitch = !isStudent && list.length > 1;
          return (
            <section className="flex flex-col gap-3">
              <h2 className="type-card-heading text-fg">{TEXT.listTitle}</h2>
              <div className="stagger flex flex-col gap-3">
                {list.map((context, index) => {
                  const current = list.length === 1 || isCurrentContext(user, context);
                  return (
                    <Card
                      key={context.id}
                      style={staggerStyle(index)}
                      padding="md"
                      className={cn(
                        'flex flex-col gap-3 transition-colors duration-200 sm:flex-row sm:items-center sm:justify-between',
                        current && 'border-success/30',
                      )}
                    >
                      <div className="flex min-w-0 flex-col gap-1">
                        <StatusBadge tone={current ? 'success' : 'info'} size="sm" dot={current} className="w-fit">
                          {current ? TEXT.current : TEXT.authorized}
                        </StatusBadge>
                        <p className="type-body-medium text-fg">{context.institutionName}</p>
                        <p className="type-caption text-fg-muted">{context.note}</p>
                      </div>
                      {canSwitch &&
                        (current ? (
                          <Button variant="secondary" size="sm" disabled className="self-start sm:self-center">
                            {TEXT.currentButton}
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            className="self-start sm:self-center"
                            loading={switchingId === context.id}
                            disabled={switchingId !== null}
                            onClick={() => void onSwitch(context)}
                          >
                            {TEXT.switchButton}
                          </Button>
                        ))}
                    </Card>
                  );
                })}
              </div>
              {canSwitch ? (
                <Panel size="sm" title={TEXT.changesTitle}>
                  {TEXT.changesText}
                </Panel>
              ) : (
                <Panel size="sm" title={isStudent ? undefined : TEXT.singleTitle}>
                  {isStudent ? TEXT.studentText : TEXT.singleText}
                </Panel>
              )}
            </section>
          );
        }}
      </QueryView>

    </div>
  );
}
