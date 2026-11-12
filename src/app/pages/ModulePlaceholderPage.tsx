import { Link } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { useRouteMeta } from '@/app/router/useRouteMeta';
import { Icon } from '@/shared/components/icons';
import { buttonClasses, Card, PageHeader, StatusBadge } from '@/shared/components/ui';

const DOMAIN_LABEL = { platform: 'Platform', lifecycle: 'Research lifecycle', examination: 'Examination' } as const;

/** Rendered for any module route that has not been built yet. Driven by route `handle` metadata. */
export default function ModulePlaceholderPage() {
  const meta = useRouteMeta();
  const title = meta?.title ?? 'Module';

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={meta?.domain ? DOMAIN_LABEL[meta.domain] : undefined}
        title={title}
        description={meta?.description}
      />
      <Card padding="lg" className="flex flex-col items-center gap-4 py-14 text-center">
        <span className="inline-flex size-12 items-center justify-center rounded-md bg-primary-soft text-primary">
          <Icon name={meta?.icon ?? 'dashboard'} size="lg" />
        </span>
        <div className="flex max-w-md flex-col items-center gap-2">
          <StatusBadge tone="info" dot>
            In development
          </StatusBadge>
          <h2 className="text-section font-semibold text-fg">{title} is on the way</h2>
          <p className="text-body text-fg-muted">
            This module is reserved in the route tree and navigation. Its screens will be added here as the feature is
            implemented.
          </p>
        </div>
        <Link to={PATHS.platform.home} className={buttonClasses({ variant: 'secondary', size: 'md' })}>
          Back to overview
        </Link>
      </Card>
    </div>
  );
}
