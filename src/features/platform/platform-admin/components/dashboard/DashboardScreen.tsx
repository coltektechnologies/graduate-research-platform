import {
  EmptyState,
  ListRow,
  MetricCard,
  PageHeader,
  Panel,
  QueryView,
  SkeletonCards,
  SkeletonList,
  StatusBadge,
} from "@/shared/components/ui";
import { staggerStyle } from "@/shared/utils/stagger";
import { COMMON_TEXT } from "@/features/platform/platform-admin/content/common";
import { DASHBOARD_TEXT } from "@/features/platform/platform-admin/content/institutions";
import { useDashboard } from "@/features/platform/platform-admin/hooks";
import type {
  AttentionItem,
  DashboardSummary,
  LinksProps,
  PlatformAdminLinks,
} from "@/features/platform/platform-admin/types";

const TEXT = DASHBOARD_TEXT;

const targetLink = (item: AttentionItem, links: PlatformAdminLinks): string => {
  switch (item.target.kind) {
    case "pilot":
      return links.pilot(item.target.institutionId);
    case "institution":
      return links.institution(item.target.institutionId);
    case "suspension":
      return links.suspension(item.target.institutionId);
    case "staff":
      return links.staffMember(item.target.staffId);
    case "incident":
      return links.incident(item.target.incidentId);
    case "access":
      return links.supportAccess;
  }
};

const itemTitle = (item: AttentionItem): string => {
  if (item.area === "pilot") return TEXT.itemTitles.pilot(item.title);
  if (item.area === "health") return TEXT.itemTitles.service(item.title);
  return item.title;
};

const itemStatus = (item: AttentionItem): string => {
  if (item.status.startsWith("ends:"))
    return TEXT.statuses.endsIn(Number(item.status.slice(5)));
  if (item.status === "decision") return TEXT.statuses.decision;
  if (item.status === "suspended") return TEXT.statuses.suspended;
  if (item.status === "mfa") return TEXT.statuses.mfaReset;
  return TEXT.statuses.degraded;
};

const AREA_LABELS: Record<string, string> = TEXT.areas;

const attentionSentence = ({
  attentionCounts: counts,
}: DashboardSummary): string => {
  const parts = [
    counts.endingSoon > 0 && TEXT.attentionParts.endingSoon(counts.endingSoon),
    counts.decisions > 0 && TEXT.attentionParts.decisions(counts.decisions),
    counts.suspended > 0 && TEXT.attentionParts.suspended(counts.suspended),
    counts.security > 0 && TEXT.attentionParts.security(counts.security),
    counts.health > 0 && TEXT.attentionParts.health(counts.health),
  ].filter((part): part is string => Boolean(part));
  if (parts.length <= 1) return `${parts.join("")}.`;
  const sentence = `${parts.slice(0, -1).join(", ")} and ${parts.at(-1) ?? ""}.`;
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
};

/** Cross-institution overview for Platform Admin. */
export function DashboardScreen({ links }: LinksProps) {
  const dashboard = useDashboard();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />
      <QueryView
        query={dashboard}
        loading={
          <div className="flex flex-col gap-6">
            <SkeletonCards count={4} />
            <SkeletonList rows={4} />
          </div>
        }
      >
        {(summary) => (
          <div className="flex flex-col gap-6">
            {summary.attention.length > 0 ? (
              <Panel
                tone="warning"
                title={TEXT.attentionTitle(summary.attention.length)}
                className="animate-rise"
              >
                {attentionSentence(summary)}
              </Panel>
            ) : (
              <Panel
                tone="success"
                icon
                title={TEXT.attentionNone}
                className="animate-rise"
              />
            )}

            <div className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                style={staggerStyle(0)}
                label={TEXT.metrics.institutions}
                value={summary.institutions.total}
                badge={
                  <StatusBadge size="sm">
                    {TEXT.metrics.activeBadge(summary.institutions.active)}
                  </StatusBadge>
                }
                href={links.institutions}
              />
              <MetricCard
                style={staggerStyle(1)}
                label={TEXT.metrics.pilots}
                value={summary.pilots.active}
                badge={
                  <StatusBadge size="sm">
                    {TEXT.metrics.endingBadge(summary.pilots.endingSoon)}
                  </StatusBadge>
                }
                href={links.pilots}
              />
              <MetricCard
                style={staggerStyle(2)}
                label={TEXT.metrics.support}
                value={summary.support.open}
                badge={
                  <StatusBadge size="sm">
                    {TEXT.metrics.urgentBadge(summary.support.urgent)}
                  </StatusBadge>
                }
                href={links.support}
              />
              <MetricCard
                style={staggerStyle(3)}
                label={TEXT.metrics.health}
                value={
                  summary.health.degraded > 0
                    ? TEXT.metrics.healthDegraded
                    : TEXT.metrics.healthNormal
                }
                badge={
                  summary.health.degraded > 0 ? (
                    <StatusBadge tone="warning" size="sm" dot pulse>
                      {TEXT.metrics.degradedBadge(summary.health.degraded)}
                    </StatusBadge>
                  ) : undefined
                }
                href={links.health}
              />
            </div>

            <section className="flex flex-col gap-3">
              <h2 className="type-section text-fg">{TEXT.needsAttention}</h2>
              {summary.attention.length === 0 ? (
                <EmptyState
                  icon="success"
                  title={TEXT.attentionNone}
                  description={TEXT.emptyAttention}
                />
              ) : (
                <div className="stagger flex flex-col gap-2.5">
                  {summary.attention.map((item, index) => (
                    <ListRow
                      key={item.id}
                      style={staggerStyle(index)}
                      to={targetLink(item, links)}
                      title={itemTitle(item)}
                      columns="minmax(0,1.4fr) minmax(0,1fr) minmax(0,1fr) auto"
                      meta={[
                        <StatusBadge key="status" tone={item.tone}>
                          {itemStatus(item)}
                        </StatusBadge>,
                        AREA_LABELS[item.area],
                      ]}
                      action={
                        <span className="inline-flex items-center gap-1 type-label text-primary">
                          {COMMON_TEXT.open}
                        </span>
                      }
                    />
                  ))}
                </div>
              )}
            </section>

            <Panel size="sm">{TEXT.note}</Panel>
          </div>
        )}
      </QueryView>
    </div>
  );
}
