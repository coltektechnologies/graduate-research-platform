import type { AcademicLinks, WorkItem } from '@/features/lifecycle/academic-workspace/types';

/** Where a work item opens. */
export const workHref = (item: WorkItem, links: AcademicLinks): string => {
  switch (item.kind) {
    case 'thesis':
      return links.review(item.targetId);
    case 'title':
      return links.titleReview(item.studentId, item.caseId);
    case 'correction':
      return links.correction(item.targetId);
    case 'clearance':
      return links.clearance(item.studentId, item.caseId);
  }
};
