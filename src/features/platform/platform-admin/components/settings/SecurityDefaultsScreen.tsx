import { PageHeader, Panel, StatusBadge } from '@/shared/components/ui';
import { DEFAULTS_TEXT, SETTINGS_TEXT } from '@/features/platform/platform-admin/content/operations';
import type { LinksProps } from '@/features/platform/platform-admin/types';

const TEXT = DEFAULTS_TEXT;

/** Platform guardrails for operators and support elevation. */
export function SecurityDefaultsScreen({ links }: LinksProps) {

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumbs={[{ label: SETTINGS_TEXT.title, to: links.settings }, { label: TEXT.title }]}
        title={TEXT.title}
        description={TEXT.description}
        actions={<StatusBadge tone="info">{TEXT.badge}</StatusBadge>}
      />
      {(
        // The backend keeps these guardrails fixed and only exposes the pilot warning window (Settings).
        <Panel tone="warning" size="sm" title={TEXT.unavailableTitle}>
          {TEXT.unavailableText}
        </Panel>
      )}
      <Panel size="sm">{SETTINGS_TEXT.note}</Panel>
    </div>
  );
}
