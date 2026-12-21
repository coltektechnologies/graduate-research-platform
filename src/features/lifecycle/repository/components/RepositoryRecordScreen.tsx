import { downloadStoredFile, RepositoryAccessBadge } from '@/shared/components/lifecycle';
import { Button, Card, CardHeader, PageHeader, Panel, QueryView, SkeletonDetail } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { formatDate } from '@/shared/utils/format';
import { requestRecordDownload } from '@/features/lifecycle/repository/api/repositoryApi';
import { RECORD_TEXT, SEARCH_TEXT } from '@/features/lifecycle/repository/content';
import { useRepositoryRecord } from '@/features/lifecycle/repository/hooks';
import type { LinksProps } from '@/features/lifecycle/repository/types';

const TEXT = RECORD_TEXT;

export interface RepositoryRecordScreenProps extends LinksProps {
  recordId: string;
}

/** Published thesis metadata, abstract and access (Figma S16). */
export function RepositoryRecordScreen({ recordId, links }: RepositoryRecordScreenProps) {
  const record = useRepositoryRecord(recordId);
  const user = useCurrentUser();
  const toast = useToast();
  const download = useMutation(requestRecordDownload);

  const onDownload = async () => {
    try {
      const file = await download.mutate(user, recordId);
      if (file) downloadStoredFile(file);
      toast.success(TEXT.downloaded);
    } catch (caught) {
      toast.error(TEXT.downloadFailed, caught instanceof Error ? caught.message : undefined);
    }
  };

  return (
    <QueryView query={record} loading={<SkeletonDetail />}>
      {(item) => (
        <div className="flex flex-col gap-6">
          <PageHeader
            breadcrumbs={[{ label: SEARCH_TEXT.title, to: links.search }, { label: item.author }]}
            title={TEXT.title}
            description={item.title}
            actions={<RepositoryAccessBadge status={item.access} />}
          />
          <Card padding="lg" className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-2">
              <p className="type-section text-fg">{item.author}</p>
              <p className="type-body text-fg-muted">{TEXT.meta(item.programme, item.institution, item.year)}</p>
              <p className="type-caption text-fg-muted">{TEXT.supervisors(item.supervisors.join(' · '))}</p>
              <p className="type-caption text-fg-muted">{TEXT.keywords(item.keywords.join(' · '))}</p>
            </div>
            <Button leftIcon="download" onClick={() => void onDownload()} loading={download.pending} disabled={item.downloadAvailable === false || item.access === 'embargoed'}>
              {item.downloadAvailable === false || item.access === 'embargoed' ? TEXT.embargoed : TEXT.download}
            </Button>
          </Card>
          <Card padding="lg">
            <CardHeader title={TEXT.abstract} />
            <p className="max-w-3xl type-body text-fg-muted">{item.abstract}</p>
          </Card>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Panel tone={item.access === 'embargoed' ? 'warning' : 'info'} title={TEXT.access} className="items-start sm:flex-col sm:items-start">
              <p className="type-body text-fg">{TEXT.accessText[item.access]}</p>
            </Panel>
            <Card padding="lg">
              <CardHeader title={TEXT.completion} />
              <p className="type-body text-fg-muted">
                {item.completedAt
                  ? TEXT.completionText(formatDate(item.completedAt), formatDate(item.publishedAt))
                  : TEXT.publicationText(formatDate(item.publishedAt))}
              </p>
            </Card>
          </div>
        </div>
      )}
    </QueryView>
  );
}
