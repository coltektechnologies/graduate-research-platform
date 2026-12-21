import { CORRECTION_ROUTE_LABELS } from '@/shared/components/lifecycle';
import { Button, Card, CardHeader, EmptyState, PageHeader, Panel, QueryView, SkeletonDetail, StatusBadge } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { formatDate } from '@/shared/utils/format';
import { COMMON, EXTERNAL_TEXT } from '@/features/lifecycle/academic-workspace/content';
import { useAcademicCase } from '@/features/lifecycle/academic-workspace/hooks';
import type { LinksProps } from '@/features/lifecycle/academic-workspace/types';

const TEXT = EXTERNAL_TEXT;

export interface ExternalContextScreenProps extends LinksProps {
  caseId: string;
}

/** Authorized internal view of the external report outcome and correction route (Figma AI08). */
export function ExternalContextScreen({ caseId, links }: ExternalContextScreenProps) {
  const query = useAcademicCase(caseId);
  const toast = useToast();

  return (
    <QueryView query={query} loading={<SkeletonDetail />}>
      {({ researchCase }) => {
        const report = researchCase.externalReport;
        return (
          <div className="flex flex-col gap-6">
            <PageHeader
              breadcrumbs={[
                { label: COMMON.students, to: links.students },
                { label: researchCase.studentName, to: links.case(researchCase.studentId, researchCase.id) },
                { label: TEXT.crumb },
              ]}
              title={TEXT.title}
              description={TEXT.description}
              actions={report ? <StatusBadge tone="success">{TEXT.received}</StatusBadge> : undefined}
            />
            {!report ? (
              <EmptyState icon="externalAssignments" title={TEXT.noneTitle} description={TEXT.noneText} />
            ) : (
              <>
                <Card padding="lg" className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex flex-col gap-2">
                    <p className="type-label text-fg-muted uppercase">{TEXT.outcome}</p>
                    <p className="type-section text-fg">{report.outcome}</p>
                    <p className="type-body text-fg-muted">{TEXT.examiner(report.examiner, formatDate(report.submittedAt))}</p>
                    <p className="type-caption text-fg-muted">{TEXT.reviewed(report.reviewedVersion)}</p>
                  </div>
                  <Button variant="secondary" onClick={() => toast.info(TEXT.viewReport, TEXT.reportRestricted)}>
                    {TEXT.viewReport}
                  </Button>
                </Card>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <Panel tone="info" title={TEXT.route} className="items-start sm:flex-col sm:items-start">
                    <div className="flex flex-col gap-4">
                      <p className="type-body text-fg">{TEXT.routeText[report.route]}</p>
                      <StatusBadge tone="info" size="sm">
                        {CORRECTION_ROUTE_LABELS[report.route]}
                      </StatusBadge>
                    </div>
                  </Panel>
                  <Card padding="lg">
                    <CardHeader title={TEXT.requirements} />
                    <ol className="flex list-decimal flex-col gap-3 pl-5 type-body text-fg">
                      {report.requirements.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ol>
                  </Card>
                </div>
                <Card padding="lg">
                  <CardHeader title={TEXT.visibility} />
                  <p className="type-body text-fg-muted">{TEXT.visibilityText}</p>
                </Card>
              </>
            )}
          </div>
        );
      }}
    </QueryView>
  );
}
