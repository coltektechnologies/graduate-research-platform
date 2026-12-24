import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { humanise } from '@/shared/components/lifecycle';
import {
  Button,
  buttonClasses,
  Card,
  DescriptionList,
  EmptyState,
  Input,
  PageHeader,
  Panel,
  QueryView,
  Select,
  SkeletonDetail,
  SkeletonList,
  StatusBadge,
  Textarea,
} from '@/shared/components/ui';
import { useQuery } from '@/shared/hooks/useQuery';
import { useToast } from '@/shared/hooks/useToast';
import { dataChanges } from '@/shared/utils/emitter';
import { formatDate, formatDateTime } from '@/shared/utils/format';
import { listAcademicYears } from '../api/defensesApi';
import {
  correctFile,
  createRecord,
  getProcessingRecord,
  getRecordFile,
  listApprovedTheses,
  listProcessingRecords,
  markReady,
  publishRecord,
  reinstateRecord,
  saveMetadata,
  uploadCorrectedFile,
  VISIBILITIES,
  withdrawRecord,
  type ProcessingRecord,
  type Visibility,
} from '../api/repositoryApi';
import { RECORD_STATUSES, RECORD_TONES, REPOSITORY_TEXT } from '../content/repository';
import { useInstitutionId } from '../hooks/useStudents';
import { endOfDay, errorText, isMissing, useRetryKey } from './examinationHelpers';
import { CommandButton, NotFound } from './ExaminationShared';

const TEXT = REPOSITORY_TEXT;
const P = PATHS.graduateSchool;
const subscribe = dataChanges.subscribe;

const sentence = (value: string) => {
  const text = humanise(value);
  return text.charAt(0).toUpperCase() + text.slice(1);
};
const visibilityLabel = (value: string | null) => (value ? ((TEXT.visibility as Record<string, string>)[value] ?? sentence(value)) : '—');
const asVisibility = (value: string | null | undefined): Visibility | '' => VISIBILITIES.find((item) => item === value) ?? '';
const can = (record: ProcessingRecord, action: string) => (record.availableActions ?? []).some((item) => item.includes(action));
const dateOnly = (iso: string | null) => (iso ? iso.slice(0, 10) : '');

function Status({ value }: { value: string }) {
  return <StatusBadge tone={RECORD_TONES[value] ?? 'neutral'}>{sentence(value)}</StatusBadge>;
}

function VisibilityFields({
  visibility,
  embargo,
  setVisibility,
  setEmbargo,
}: {
  visibility: Visibility | '';
  embargo: string;
  setVisibility: (value: Visibility | '') => void;
  setEmbargo: (value: string) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Select
        label={TEXT.record.visibility}
        size="md"
        options={[{ value: '', label: TEXT.record.pickVisibility }, ...VISIBILITIES.map((value) => ({ value, label: TEXT.visibility[value] }))]}
        value={visibility}
        onChange={(e) => setVisibility(asVisibility(e.target.value))}
      />
      {visibility === 'embargoed' && <Input label={TEXT.record.embargoUntil} type="date" size="md" value={embargo} onChange={(e) => setEmbargo(e.target.value)} />}
    </div>
  );
}

// ---------------------------------------------------------------- queue

export function GraduateSchoolRepositoryQueue() {
  const institutionId = useInstitutionId();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const approved = useQuery(`repository-approved:${institutionId}:${q.trim()}`, () => listApprovedTheses(institutionId, q), subscribe);
  const records = useQuery(`repository-records:${institutionId}:${q.trim()}:${status}`, () => listProcessingRecords(institutionId, { q, status }), subscribe);

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title={TEXT.queue.title} description={TEXT.queue.description} />
      <Input aria-label={TEXT.queue.search} placeholder={TEXT.queue.search} leftIcon="search" size="md" value={q} onChange={(e) => setQ(e.target.value)} />

      <section className="flex flex-col gap-3" aria-labelledby="repository-approved">
        <div>
          <h2 id="repository-approved" className="text-section font-semibold text-fg">
            {TEXT.queue.approvedTitle}
          </h2>
          <p className="mt-1 text-caption text-fg-muted">{TEXT.queue.approvedText}</p>
        </div>
        <QueryView
          query={approved}
          loading={<SkeletonList rows={2} />}
          error={{ title: TEXT.queue.loadError }}
          isEmpty={(list) => list.length === 0}
          empty={<p className="text-caption text-fg-muted">{TEXT.queue.approvedEmpty}</p>}
        >
          {(list) => (
            <ul className="flex flex-col gap-3">
              {list.map((thesis) => (
                <li key={thesis.approvalId}>
                  <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(12rem,1fr)_minmax(12rem,1.5fr)_minmax(8rem,auto)_9rem] md:items-center">
                    <h3 className="text-body font-semibold text-fg">{thesis.studentName}</h3>
                    <p className="text-caption text-fg">{thesis.title}</p>
                    <p className="text-caption text-fg-muted">{TEXT.queue.approvedOn(formatDate(thesis.approvedAt))}</p>
                    <CommandButton
                      size="sm"
                      title={TEXT.queue.createTitle}
                      description={TEXT.queue.createText}
                      success={TEXT.queue.created}
                      run={(key) => createRecord(institutionId, thesis, key)}
                      onDone={approved.refetch}
                    >
                      {TEXT.queue.create}
                    </CommandButton>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </QueryView>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="repository-records">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="repository-records" className="text-section font-semibold text-fg">
            {TEXT.queue.recordsTitle}
          </h2>
          <Select
            aria-label={TEXT.queue.status}
            size="md"
            containerClassName="w-56"
            options={[{ value: '', label: TEXT.queue.all }, ...RECORD_STATUSES.map((value) => ({ value, label: sentence(value) }))]}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          />
        </div>
        <QueryView
          query={records}
          loading={<SkeletonList rows={4} />}
          error={{ title: TEXT.queue.loadError }}
          isEmpty={(list) => list.length === 0}
          empty={<EmptyState icon="repository" title={TEXT.queue.recordsEmpty} description={TEXT.queue.recordsEmptyText} filtered={status !== ''} onClearFilters={() => setStatus('')} />}
        >
          {(list) => (
            <ul className="flex flex-col gap-3">
              {list.map((record) => (
                <li key={record.id}>
                  <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(12rem,1fr)_minmax(12rem,1.5fr)_7.5rem_8rem_7rem] md:items-center">
                    <div className="min-w-0">
                      <h3 className="text-body font-semibold text-fg">{record.studentName}</h3>
                      <p className="text-caption text-fg-muted">{record.programmeName}</p>
                    </div>
                    <p className="text-caption text-fg">{record.title}</p>
                    <Status value={record.status} />
                    <p className="text-caption text-fg-muted">{visibilityLabel(record.visibility)}</p>
                    <Link to={buildPath(P.record, { recordId: record.id })} className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}>
                      {TEXT.queue.open}
                    </Link>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </QueryView>
      </section>

      <Card padding="lg" muted>
        <p className="text-caption text-fg-muted">{TEXT.queue.note}</p>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- record

function MetadataForm({ institutionId, record, onDone }: { institutionId: string; record: ProcessingRecord; onDone: () => void }) {
  const toast = useToast();
  const retry = useRetryKey();
  const years = useQuery(`academic-years:${institutionId}`, () => listAcademicYears(institutionId));
  const [title, setTitle] = useState(record.title);
  const [abstract, setAbstract] = useState(record.abstract ?? '');
  const [keywords, setKeywords] = useState(record.keywords.join(', '));
  const [year, setYear] = useState(record.academicYearId ?? '');
  const [visibility, setVisibility] = useState<Visibility | ''>(asVisibility(record.visibility));
  const [embargo, setEmbargo] = useState(dateOnly(record.embargoUntil));
  const [reason, setReason] = useState('');
  const [pending, setPending] = useState(false);
  const published = record.status === 'published';
  const visibilityChanged = visibility !== asVisibility(record.visibility) || (visibility === 'embargoed' && embargo !== dateOnly(record.embargoUntil));

  const yearOptions = years.data?.length
    ? years.data.map((item) => ({ value: item.id, label: item.label }))
    : record.academicYearId
      ? [{ value: record.academicYearId, label: record.academicYearLabel ?? record.academicYearId }]
      : [];

  const submit = async () => {
    const list = keywords.split(',').map((item) => item.trim()).filter(Boolean);
    if (!title.trim() || !abstract.trim() || list.length === 0 || !year || !visibility || (visibility === 'embargoed' && !embargo)) {
      toast.warning(TEXT.record.metadata, TEXT.record.required);
      return;
    }
    if (published && visibilityChanged && !reason.trim()) {
      toast.warning(TEXT.record.metadata, TEXT.record.visibilityReasonHint);
      return;
    }
    const input = {
      displayTitle: title,
      abstract,
      keywords: list,
      academicYearId: year,
      visibility,
      embargoUntil: visibility === 'embargoed' ? endOfDay(embargo) : null,
      reason: published && visibilityChanged ? reason : undefined,
    };
    setPending(true);
    try {
      await saveMetadata(institutionId, record, input, retry.keyFor(JSON.stringify([record.revision, input])));
      retry.done();
      toast.success(TEXT.record.saved);
      setReason('');
      onDone();
    } catch (error) {
      toast.error(TEXT.record.metadata, errorText(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <div>
        <h2 className="text-body font-semibold text-fg">{TEXT.record.metadata}</h2>
        <p className="mt-1 text-caption text-fg-muted">{TEXT.record.metadataText}</p>
      </div>
      <Input label={TEXT.record.displayTitle} size="md" value={title} onChange={(e) => setTitle(e.target.value)} />
      <Textarea label={TEXT.record.abstract} rows={6} value={abstract} onChange={(e) => setAbstract(e.target.value)} />
      <Input label={TEXT.record.keywords} hint={TEXT.record.keywordsHint} size="md" value={keywords} onChange={(e) => setKeywords(e.target.value)} />
      <Select label={TEXT.record.year} size="md" containerClassName="max-w-sm" options={[{ value: '', label: TEXT.record.pickYear }, ...yearOptions]} value={year} onChange={(e) => setYear(e.target.value)} />
      {years.status === 'error' && <p className="type-caption text-fg-muted">{TEXT.record.yearsUnavailable}</p>}
      <VisibilityFields visibility={visibility} embargo={embargo} setVisibility={setVisibility} setEmbargo={setEmbargo} />
      {published && visibilityChanged && (
        <Textarea label={TEXT.record.visibilityReason} hint={TEXT.record.visibilityReasonHint} rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />
      )}
      <div className="flex justify-end">
        <Button loading={pending} onClick={() => void submit()}>
          {TEXT.record.save}
        </Button>
      </div>
    </Card>
  );
}

function ReasonAction({
  label,
  title,
  description,
  success,
  run,
  onDone,
  variant = 'secondary',
}: {
  label: string;
  title: string;
  description: string;
  success: string;
  run: (reason: string, key: string) => Promise<unknown>;
  onDone: () => void;
  variant?: 'secondary' | 'danger';
}) {
  const [reason, setReason] = useState('');
  return (
    <CommandButton
      variant={variant}
      tone="warning"
      title={title}
      description={description}
      success={success}
      disabled={reason.trim() === ''}
      run={(key) => run(reason, key)}
      body={<Textarea label={TEXT.record.reason} hint={TEXT.record.reasonHint} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />}
      onDone={onDone}
    >
      {label}
    </CommandButton>
  );
}

function ReinstateAction({ institutionId, record, onDone }: { institutionId: string; record: ProcessingRecord; onDone: () => void }) {
  const [reason, setReason] = useState('');
  const [visibility, setVisibility] = useState<Visibility | ''>(asVisibility(record.visibility));
  const [embargo, setEmbargo] = useState(dateOnly(record.embargoUntil));
  const ready = reason.trim() !== '' && visibility !== '' && (visibility !== 'embargoed' || embargo !== '');
  return (
    <CommandButton
      variant="secondary"
      tone="warning"
      title={TEXT.record.reinstateTitle}
      description={TEXT.record.reinstateText}
      success={TEXT.record.reinstateDone}
      disabled={!ready}
      run={(key) =>
        reinstateRecord(institutionId, record, { reason, visibility: visibility || 'restricted', embargoUntil: visibility === 'embargoed' ? endOfDay(embargo) : null }, key)
      }
      body={
        <div className="flex flex-col gap-4">
          <VisibilityFields visibility={visibility} embargo={embargo} setVisibility={setVisibility} setEmbargo={setEmbargo} />
          <Textarea label={TEXT.record.reason} hint={TEXT.record.reasonHint} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>
      }
      onDone={onDone}
    >
      {TEXT.record.reinstate}
    </CommandButton>
  );
}

function CorrectFileAction({ institutionId, record, onDone }: { institutionId: string; record: ProcessingRecord; onDone: () => void }) {
  const toast = useToast();
  const [reason, setReason] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const uploaded = useRef<{ file: File; uploadId: string } | null>(null);

  const run = async (key: string) => {
    if (!file) throw new Error(TEXT.record.onlyPdf);
    // A retried command reuses the finished upload of the same file.
    if (uploaded.current?.file !== file) uploaded.current = { file, uploadId: await uploadCorrectedFile(institutionId, record.id, file) };
    return correctFile(institutionId, record, uploaded.current.uploadId, reason, key);
  };

  return (
    <CommandButton
      variant="secondary"
      tone="warning"
      title={TEXT.record.correctTitle}
      description={TEXT.record.correctText}
      success={TEXT.record.correctDone}
      disabled={!file || reason.trim() === ''}
      run={run}
      body={
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="type-label text-fg" htmlFor="repository-file">
              {TEXT.record.pickPdf}
            </label>
            <input
              id="repository-file"
              type="file"
              accept="application/pdf"
              className="type-caption"
              onChange={(e) => {
                const picked = e.target.files?.[0] ?? null;
                if (picked && picked.type !== 'application/pdf') {
                  toast.warning(TEXT.record.pickPdf, TEXT.record.onlyPdf);
                  e.target.value = '';
                  return;
                }
                setFile(picked);
              }}
            />
          </div>
          <Textarea label={TEXT.record.reason} hint={TEXT.record.reasonHint} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>
      }
      onDone={onDone}
    >
      {TEXT.record.correct}
    </CommandButton>
  );
}

function RecordBody({ institutionId, record, onDone }: { institutionId: string; record: ProcessingRecord; onDone: () => void }) {
  const toast = useToast();
  const withdrawn = record.status === 'withdrawn';

  const openFile = async () => {
    const tab = window.open('', '_blank');
    try {
      const link = await getRecordFile(institutionId, record.id);
      if (tab) tab.location.href = link.downloadUrl;
      else window.location.assign(link.downloadUrl);
    } catch (error) {
      tab?.close();
      toast.error(TEXT.record.openFailed, errorText(error));
    }
  };

  return (
    <>
      <Card padding="lg" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="text-body font-semibold text-fg">{TEXT.record.details}</h2>
          {record.downloadAvailable && (
            <Button variant="secondary" size="sm" leftIcon="download" onClick={() => void openFile()}>
              {TEXT.record.openFile}
            </Button>
          )}
        </div>
        <DescriptionList
          items={[
            { label: TEXT.record.student, value: record.studentIdentifier ? `${record.studentName} · ${record.studentIdentifier}` : record.studentName },
            { label: TEXT.record.programme, value: record.programmeName },
            { label: TEXT.record.department, value: `${record.departmentName} · ${record.schoolName}` },
            { label: TEXT.record.supervisors, value: record.supervisors.map((item) => item.name).join(', ') || '—' },
            { label: TEXT.record.file, value: record.filename ?? TEXT.record.noFile },
            { label: TEXT.record.effective, value: visibilityLabel(record.effectiveVisibility) },
            {
              label: TEXT.record.published,
              value: withdrawn && record.withdrawnAt ? `${TEXT.record.withdrawn} ${formatDateTime(record.withdrawnAt)}` : record.publishedAt ? formatDateTime(record.publishedAt) : TEXT.record.notPublished,
            },
          ]}
        />
        {(record.blockedReasons ?? []).length > 0 && (
          <Panel tone="warning" size="sm" title={TEXT.record.blocked}>
            {(record.blockedReasons ?? []).map(humanise).join(', ')}
          </Panel>
        )}
      </Card>

      {!withdrawn && <MetadataForm key={record.revision} institutionId={institutionId} record={record} onDone={onDone} />}

      <div className="flex flex-wrap justify-end gap-3">
        {can(record, 'correct') && <CorrectFileAction institutionId={institutionId} record={record} onDone={onDone} />}
        {can(record, 'withdraw') && (
          <ReasonAction
            variant="danger"
            label={TEXT.record.withdraw}
            title={TEXT.record.withdrawTitle}
            description={TEXT.record.withdrawText}
            success={TEXT.record.withdrawDone}
            run={(reason, key) => withdrawRecord(institutionId, record, reason, key)}
            onDone={onDone}
          />
        )}
        {can(record, 'reinstate') && <ReinstateAction institutionId={institutionId} record={record} onDone={onDone} />}
        {can(record, 'ready') && (
          <CommandButton variant="secondary" title={TEXT.record.readyTitle} description={TEXT.record.readyText} success={TEXT.record.readyDone} run={(key) => markReady(institutionId, record, key)} onDone={onDone}>
            {TEXT.record.ready}
          </CommandButton>
        )}
        {can(record, 'publish') && (
          <CommandButton title={TEXT.record.publishTitle} description={TEXT.record.publishText} success={TEXT.record.publishDone} run={(key) => publishRecord(institutionId, record, key)} onDone={onDone}>
            {TEXT.record.publish}
          </CommandButton>
        )}
      </div>

      {(record.files ?? []).length > 1 && (
        <Card padding="lg" className="flex flex-col gap-2">
          <h2 className="text-body font-semibold text-fg">{TEXT.record.files}</h2>
          <ul className="flex flex-col gap-1">
            {(record.files ?? []).map((file, index) => (
              <li key={file.id ?? index} className="text-caption text-fg-muted">
                <span className="text-fg">{TEXT.record.fileOrdinal(file.ordinal ?? index + 1)}</span>
                {file.active ? ` · ${TEXT.record.active}` : ''}
                {file.reason ? ` · ${file.reason}` : ''}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}

export function GraduateSchoolRepositoryRecord({ recordId }: { recordId: string }) {
  const institutionId = useInstitutionId();
  const record = useQuery(`repository-record:${institutionId}:${recordId}`, () => getProcessingRecord(institutionId, recordId), subscribe);

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={record.data?.title ?? TEXT.record.title}
        description={record.data ? `${record.data.studentName} · ${record.data.programmeName}` : undefined}
        breadcrumbs={[{ label: TEXT.queue.title, to: P.repository }, { label: record.data?.studentName ?? TEXT.record.title }]}
        actions={record.data ? <Status value={record.data.status} /> : undefined}
      />
      {isMissing(record.error) ? (
        <NotFound />
      ) : (
        <QueryView query={record} loading={<SkeletonDetail />} error={{ title: TEXT.record.loadError }}>
          {(data) => <RecordBody institutionId={institutionId} record={data} onDone={record.refetch} />}
        </QueryView>
      )}
    </div>
  );
}
