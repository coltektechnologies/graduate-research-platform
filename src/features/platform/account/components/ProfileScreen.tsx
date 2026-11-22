import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonClasses, Card, CardHeader, DescriptionList, Panel, QueryView, Skeleton } from '@/shared/components/ui';
import { isPlatformRole, roleLabel } from '@/shared/config/roles';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { joinMeta } from '@/shared/utils/format';
import { ACCOUNT_TEXT, OFFICIAL_FIELD_LABELS } from '@/features/platform/account/content/account';
import { useAccountOverview } from '@/features/platform/account/hooks';
import { AccountIdentity } from './AccountIdentity';
import { EditPersonalDialog } from './EditPersonalDialog';

const TEXT = ACCOUNT_TEXT.profile;

export interface ProfileScreenProps {
  links: { changeRequest: string };
}

/** Personal and institution-managed details for the signed-in user. */
export function ProfileScreen({ links }: ProfileScreenProps) {
  const user = useCurrentUser();
  const overview = useAccountOverview(user);
  const [editing, setEditing] = useState(false);
  const platformAccount = isPlatformRole(user.role);

  return (
    <QueryView
      query={overview}
      loading={
        <div className="flex flex-col gap-4" role="status" aria-busy="true">
          <Skeleton className="h-32 w-full rounded-md" />
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-56 rounded-md" />
            <Skeleton className="h-56 rounded-md" />
          </div>
        </div>
      }
    >
      {({ profile, pendingRequests }) => (
        <div className="stagger flex flex-col gap-4">
          <AccountIdentity
            name={profile.personal.displayName}
            detail={joinMeta(roleLabel(user.role), profile.institutionName)}
            badge={ACCOUNT_TEXT.activeAccount}
            aside={TEXT.limitNote}
          />

          {pendingRequests.length > 0 && (
            <Panel tone="warning" size="sm" icon title={TEXT.pendingTitle(pendingRequests.length)} className="animate-rise">
              <ul className="flex flex-col gap-0.5">
                {pendingRequests.map((request) => (
                  <li key={request.id}>
                    {request.reference}: {TEXT.pendingItem(OFFICIAL_FIELD_LABELS[request.field], request.requestedValue)}
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="flex flex-col">
              <CardHeader title={TEXT.personalTitle} description={TEXT.personalDescription} />
              <DescriptionList
                columns={1}
                items={[
                  { label: TEXT.displayName, value: profile.personal.displayName },
                  { label: TEXT.phone, value: profile.personal.phone },
                ]}
                className="flex-1 border-t border-border pt-4"
              />
              <Button variant="secondary" size="sm" leftIcon="edit" className="mt-5 self-start" onClick={() => setEditing(true)}>
                {TEXT.editPersonal}
              </Button>
            </Card>

            <Card className="flex flex-col">
              <CardHeader title={TEXT.officialTitle} description={TEXT.officialDescription} />
              <DescriptionList
                columns={1}
                items={[
                  { label: OFFICIAL_FIELD_LABELS.officialName, value: profile.official.officialName },
                  { label: OFFICIAL_FIELD_LABELS.institutionalEmail, value: profile.official.institutionalEmail },
                  { label: OFFICIAL_FIELD_LABELS.programme, value: profile.official.programme },
                ]}
                className="flex-1 border-t border-border pt-4"
              />
              {platformAccount ? (
                <p className="mt-5 text-caption text-fg-muted">{TEXT.platformNote}</p>
              ) : (
                <Link to={links.changeRequest} className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'mt-5 self-end' })}>
                  {TEXT.requestChange}
                </Link>
              )}
            </Card>
          </div>

          <Panel tone="info" size="sm" title={TEXT.lockedTitle}>
            {TEXT.lockedText}
          </Panel>

          <EditPersonalDialog open={editing} onClose={() => setEditing(false)} user={user} personal={profile.personal} />
        </div>
      )}
    </QueryView>
  );
}
