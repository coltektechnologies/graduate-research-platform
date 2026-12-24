import { useState } from 'react';
import { Icon } from '@/shared/components/icons';
import { Button, Card, CardHeader, Panel, QueryView, SkeletonCards, StatusBadge } from '@/shared/components/ui';
import { isPlatformRole, roleLabel } from '@/shared/config/roles';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { joinMeta } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { ACCOUNT_TEXT } from '@/features/platform/account/content/account';
import { useAccountOverview } from '@/features/platform/account/hooks';
import { AccountIdentity } from './AccountIdentity';
import { ChangePasswordDialog } from './ChangePasswordDialog';
import { EmailTwoStepCard } from './EmailTwoStepCard';
import { SessionsCard } from './SessionsCard';

const TEXT = ACCOUNT_TEXT.security;
/** Email codes and recovery codes are not offered to platform staff on the backend yet, so only the app is listed. */
const MFA_METHODS = TEXT.mfaMethods.filter((method) => method.id === 'app');

export interface SecurityScreenProps {
  links: { signOut: string };
}

/** Password, current session and multi-factor settings. */
export function SecurityScreen(_props: SecurityScreenProps) {
  const user = useCurrentUser();
  const overview = useAccountOverview(user);
  const [changing, setChanging] = useState(false);

  return (
    <QueryView query={overview} loading={<SkeletonCards count={3} className="xl:grid-cols-2" />}>
      {({ profile }) => (
        <div className="stagger flex flex-col gap-4">
          <AccountIdentity
            size="md"
            name={profile.personal.displayName}
            detail={joinMeta(roleLabel(user.role), user.context)}
            badge={TEXT.sessionActive}
          />

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="flex flex-col gap-4">
              <CardHeader className="mb-0" title={TEXT.passwordTitle} description={TEXT.passwordDescription} />
              <p className="inline-flex items-center gap-2 rounded-sm bg-surface-muted px-3 py-2 type-caption text-fg-muted">
                <Icon name="lock" size="sm" />
                {TEXT.passwordState}
              </p>
              <Button variant="secondary" size="sm" className="self-start" onClick={() => setChanging(true)}>
                {TEXT.changePassword}
              </Button>
            </Card>

            {!isPlatformRole(user.role) && <EmailTwoStepCard />}
          </div>

          {<SessionsCard />}

          <Card className="flex flex-col gap-4">
            <CardHeader
              className="mb-0"
              title={TEXT.mfaTitle}
              description={TEXT.mfaDescription}
              actions={<StatusBadge tone="info">{TEXT.mfaPolicy}</StatusBadge>}
            />
            <Panel tone={user.mfaEnabled ? 'success' : 'neutral'} size="sm" icon={user.mfaEnabled}>
              {user.mfaEnabled ? TEXT.mfaOn : TEXT.mfaOff}
            </Panel>
            {user.mfaEnabled && isPlatformRole(user.role) && (
              <div className="flex flex-col gap-2">
                <p className="type-label text-fg-muted">{TEXT.mfaMethodsTitle}</p>
                <ul className="stagger flex flex-col divide-y divide-border rounded-md border border-border">
                  {MFA_METHODS.map((method, index) => (
                    <li key={method.id} style={staggerStyle(index)} className="flex items-center gap-3 px-4 py-3">
                      <span className="inline-flex size-8 items-center justify-center rounded-sm bg-surface-muted text-fg-muted">
                        <Icon name={method.icon} size="sm" />
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <p className="type-body-medium text-fg">{method.label}</p>
                        <p className="type-caption text-fg-muted">{method.detail}</p>
                      </div>
                      <StatusBadge tone={method.id === 'app' ? 'success' : 'neutral'} size="sm">
                        {method.state}
                      </StatusBadge>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>

          <Panel size="sm">{TEXT.auditNote}</Panel>

          <ChangePasswordDialog open={changing} onClose={() => setChanging(false)} />
        </div>
      )}
    </QueryView>
  );
}
