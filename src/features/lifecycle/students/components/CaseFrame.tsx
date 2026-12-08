import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader, QueryView, SkeletonDetail } from '@/shared/components/ui';
import { cn } from '@/shared/utils/cn';
import { CASE_TABS, COMMON } from '@/features/lifecycle/students/content';
import { useMyCase } from '@/features/lifecycle/students/hooks';
import type { CaseScreenProps, StudentCaseDetail, StudentLinks } from '@/features/lifecycle/students/types';

export type CaseTab = 'overview' | 'title' | 'draft' | 'submissions' | 'corrections' | 'defense';

const TAB_ORDER: readonly CaseTab[] = ['overview', 'title', 'draft', 'submissions', 'corrections', 'defense'];

const tabHref = (links: StudentLinks, caseId: string, tab: CaseTab): string =>
  ({
    overview: links.case(caseId),
    title: links.title(caseId),
    draft: links.draft(caseId),
    submissions: links.submissions(caseId),
    corrections: links.corrections(caseId),
    defense: links.defense(caseId),
  })[tab];

/** Section links for a research case. Each section is its own address so it can be bookmarked and deep-linked. */
function CaseTabs({ links, caseId, active }: { links: StudentLinks; caseId: string; active: CaseTab }) {
  return (
    <nav aria-label={CASE_TABS.label} className="flex gap-6 overflow-x-auto border-b border-border [scrollbar-width:none]">
      {TAB_ORDER.map((tab) => {
        const href = tabHref(links, caseId, tab);
        const selected = tab === active;
        return (
          <Link
            key={tab}
            to={href}
            aria-current={selected ? 'page' : undefined}
            className={cn(
              'relative -mb-px inline-flex shrink-0 items-center gap-2 border-b-2 pt-1 pb-2.5 type-body-medium whitespace-nowrap transition-colors duration-150',
              selected ? 'border-primary text-primary' : 'border-transparent text-fg hover:text-primary',
            )}
          >
            {CASE_TABS[tab]}
          </Link>
        );
      })}
    </nav>
  );
}

export interface CaseFrameProps extends CaseScreenProps {
  tab: CaseTab;
  /** Page title. Defaults to the section name. */
  title?: (detail: StudentCaseDetail) => ReactNode;
  description: (detail: StudentCaseDetail) => ReactNode;
  actions?: (detail: StudentCaseDetail) => ReactNode;
  children: (detail: StudentCaseDetail) => ReactNode;
}

/** Shared frame for every research case section: breadcrumbs, heading, section tabs and the loaded case. */
export function CaseFrame({ caseId, links, tab, title, description, actions, children }: CaseFrameProps) {
  const query = useMyCase(caseId);

  return (
    <QueryView query={query} loading={<SkeletonDetail />}>
      {(detail) => (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={[{ label: COMMON.researchCases, to: links.cases }, { label: caseId, to: tab === 'overview' ? undefined : links.case(caseId) }]}
              title={title ? title(detail) : CASE_TABS[tab]}
              description={description(detail)}
              actions={actions?.(detail)}
            />
            <CaseTabs links={links} caseId={caseId} active={tab} />
          </div>
          {children(detail)}
        </div>
      )}
    </QueryView>
  );
}
