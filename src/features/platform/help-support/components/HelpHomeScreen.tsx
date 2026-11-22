import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { Accordion, buttonClasses, Card, CardHeader, DescriptionList, IconTile, Input, PageHeader, Panel } from '@/shared/components/ui';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { formatRelativeDay } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { helpNow } from '@/features/platform/help-support/api/helpApi';
import { HELP_COMMON, HOME_TEXT, ROUTE_DESCRIPTIONS, ROUTE_LABELS } from '@/features/platform/help-support/content';
import { useHelpContacts, useMyRequests } from '@/features/platform/help-support/hooks';
import type { HelpRoute, LinksProps } from '@/features/platform/help-support/types';
import { RequestStatusBadge } from './RequestStatusBadge';

const TEXT = HOME_TEXT;
const RECENT_LIMIT = 3;
const ROUTES: { route: HelpRoute; icon: 'school' | 'userCog' | 'server' }[] = [
  { route: 'institution_support', icon: 'school' },
  { route: 'institution_admin', icon: 'userCog' },
  { route: 'platform_support', icon: 'server' },
];

function Contacts() {
  const contacts = useHelpContacts();
  const data = contacts.data;
  if (!data?.supportEmail) return null;

  return (
    <Card className="animate-rise">
      <CardHeader title={TEXT.contactsTitle} description={data.institutionName} />
      <DescriptionList
        columns={1}
        items={[
          { label: TEXT.contacts.graduateSchool, value: <a href={`mailto:${data.graduateSchoolEmail}`} className="text-primary hover:underline">{data.graduateSchoolEmail}</a> },
          { label: TEXT.contacts.support, value: <a href={`mailto:${data.supportEmail}`} className="text-primary hover:underline">{data.supportEmail}</a> },
          { label: TEXT.contacts.phone, value: data.phone },
        ]}
      />
    </Card>
  );
}

function RecentRequests({ links }: LinksProps) {
  const requests = useMyRequests();
  const recent = (requests.data ?? []).slice(0, RECENT_LIMIT);

  return (
    <Card>
      <CardHeader
        title={TEXT.recentTitle}
        actions={
          <Link to={links.requests} className="inline-flex items-center gap-1 type-label text-primary hover:underline">
            {TEXT.viewAll}
          </Link>
        }
      />
      {recent.length === 0 ? (
        <p className="type-caption text-fg-muted">{TEXT.recentEmpty}</p>
      ) : (
        <ul className="stagger flex flex-col gap-2">
          {recent.map((request, index) => (
            <li key={request.id} style={staggerStyle(index)}>
              <Link
                to={links.request(request.id)}
                className="flex items-center justify-between gap-3 rounded-sm border border-border p-3 transition-[border-color,transform] duration-150 hover:-translate-y-px hover:border-border-strong"
              >
                <div className="flex min-w-0 flex-col">
                  <span className="truncate type-label text-fg">{request.title}</span>
                  <span className="type-caption text-fg-subtle">{`${request.reference} · ${formatRelativeDay(request.updatedAt, helpNow(), HELP_COMMON.yesterday)}`}</span>
                </div>
                <RequestStatusBadge status={request.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/** Help home: common questions, routing guide, contacts and recent requests. */
export function HelpHomeScreen({ links }: LinksProps) {
  const user = useCurrentUser();
  const [search, setSearch] = useState('');
  const member = Boolean(user.institutionId);

  const guides = useMemo(() => {
    const query = search.trim().toLowerCase();
    return TEXT.guides.filter((guide) => !query || `${guide.question} ${guide.answer}`.toLowerCase().includes(query));
  }, [search]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={HELP_COMMON.title}
        description={TEXT.description}
        actions={
          member ? (
            <>
              <Link to={links.requests} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                {TEXT.myRequests}
              </Link>
              <Link to={links.newRequest} className={buttonClasses({ size: 'sm' })}>
                <Icon name="plus" size="sm" />
                {TEXT.newRequest}
              </Link>
            </>
          ) : undefined
        }
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <Card className="animate-rise flex flex-col gap-3">
            <CardHeader className="mb-0" title={TEXT.guidesTitle} />
            <Input aria-label={TEXT.search} placeholder={TEXT.search} leftIcon="search" size="md" value={search} onChange={(e) => setSearch(e.target.value)} />
            {guides.length === 0 ? (
              <p className="py-4 type-caption text-fg-muted">{TEXT.noResults}</p>
            ) : (
              <Accordion key={search} items={guides.map((guide) => ({ id: guide.id, title: guide.question, content: guide.answer }))} />
            )}
          </Card>
          <section className="flex flex-col gap-3">
            <h2 className="type-section text-fg">{TEXT.routingTitle}</h2>
            <div className="stagger grid grid-cols-1 gap-3 md:grid-cols-3">
              {ROUTES.map(({ route, icon }, index) => (
                <Card key={route} style={staggerStyle(index)} className="flex flex-col gap-3">
                  <IconTile icon={icon} size="sm" />
                  <p className="type-card-heading text-fg">{ROUTE_LABELS[route]}</p>
                  <p className="type-caption text-fg-muted">{ROUTE_DESCRIPTIONS[route]}</p>
                </Card>
              ))}
            </div>
          </section>
        </div>
        <div className="stagger flex min-w-0 flex-col gap-4">
          {member ? (
            <>
              <RecentRequests links={links} />
              <Contacts />
            </>
          ) : (
            <Panel tone="info" icon title={TEXT.platformTitle}>
              {TEXT.platformText}
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
