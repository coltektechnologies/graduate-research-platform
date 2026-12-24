import { useState, type ReactNode } from 'react';
import { Button, ConfirmDialog, ConflictDialog, PageHeader, Panel, QueryView, SkeletonDetail } from '@/shared/components/ui';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { staggerStyle } from '@/shared/utils/stagger';
import type { TenantPolicy } from '@/shared/types/platform';
import { isPolicySectionAvailable, savePolicySection, type PolicySection } from '@/features/platform/institution-admin/api/policyApi';
import { IA_COMMON } from '@/features/platform/institution-admin/content/common';
import { WORKFLOWS_TEXT } from '@/features/platform/institution-admin/content/workflows';
import { usePolicy } from '@/features/platform/institution-admin/hooks';
import type { LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = WORKFLOWS_TEXT;

export interface PolicyFormApi<K extends PolicySection> {
  draft: TenantPolicy[K];
  setDraft: (next: TenantPolicy[K]) => void;
  saved: TenantPolicy[K];
  /** True when the backend does not store this section yet: show the values, but nothing can be changed. */
  readOnly: boolean;
}

export interface PolicyEditorProps<K extends PolicySection> extends LinksProps {
  section: K;
  title: string;
  description: string;
  saveLabel: string;
  /** Returns a message when the draft cannot be saved. */
  validate?: (draft: TenantPolicy[K]) => string | null;
  /** Lists each changed value for the confirmation summary and audit event. */
  describe: (saved: TenantPolicy[K], draft: TenantPolicy[K]) => string[];
  children: (form: PolicyFormApi<K>) => ReactNode;
}

interface EditorBodyProps<K extends PolicySection> extends Omit<PolicyEditorProps<K>, 'title' | 'description' | 'links'> {
  policy: TenantPolicy;
}

function EditorBody<K extends PolicySection>({ policy, section, saveLabel, validate, describe, children }: EditorBodyProps<K>) {
  const user = useCurrentUser();
  const toast = useToast();
  const save = useMutation(savePolicySection<K>);
  const { conflict, capture, clear } = useConflict();
  const [draft, setDraft] = useState<TenantPolicy[K]>(policy[section]);
  const [loadedVersion, setLoadedVersion] = useState(policy.version);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saved = policy[section];
  const changes = describe(saved, draft);
  const readOnly = !isPolicySectionAvailable(section);

  const requestSave = () => {
    const message = validate?.(draft) ?? null;
    setError(message);
    if (message) return;
    if (changes.length === 0) {
      toast.info(TEXT.noChanges);
      return;
    }
    setConfirming(true);
  };

  const submit = async (version: number) => {
    try {
      const next = await save.mutate(user, section, draft, changes, version);
      setLoadedVersion(next.version);
      setConfirming(false);
      clear();
      toast.success(TEXT.saved);
    } catch (caught) {
      setConfirming(false);
      if (!capture(caught)) throw caught;
    }
  };

  return (
    <>
      {readOnly && (
        <Panel tone="warning" icon title={TEXT.unavailableTitle} className="animate-rise">
          {TEXT.unavailableText}
        </Panel>
      )}
      <div className="stagger flex flex-col gap-5">{children({ draft, setDraft, saved, readOnly })}</div>
      {!readOnly && (
      <div className="flex flex-col items-end gap-2">
        {error && (
          <p role="alert" className="animate-shake type-caption text-danger">
            {error}
          </p>
        )}
        <div className="flex items-center gap-3">
          <span className="type-caption text-fg-muted">{TEXT.version(loadedVersion)}</span>
          <Button loading={save.pending && !confirming} onClick={requestSave}>
            {saveLabel}
          </Button>
        </div>
      </div>
      )}
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void submit(loadedVersion)}
        pending={save.pending}
        tone="info"
        icon="sliders"
        title={TEXT.saveTitle}
        description={TEXT.saveDescription}
        summaryTone="info"
        summary={
          <ul className="flex flex-col gap-1">
            {changes.map((change, index) => (
              <li key={change} style={staggerStyle(index)} className="animate-rise">
                {change}
              </li>
            ))}
          </ul>
        }
        confirmLabel={TEXT.saveAction}
        cancelLabel={IA_COMMON.cancel}
      />
      <ConflictDialog
        text={IA_COMMON.conflict}
        conflict={conflict}
        onReview={() => {
          setLoadedVersion(policy.version);
          clear();
        }}
        onRetry={() => void submit(policy.version)}
        retrying={save.pending}
      />
    </>
  );
}

/** Page frame, loading state, confirmation and conflict handling for one policy section. */
export function PolicyEditor<K extends PolicySection>({ title, description, links, ...body }: PolicyEditorProps<K>) {
  const policy = usePolicy();

  return (
    <div className="flex flex-col gap-5">
      <PageHeader breadcrumbs={[{ label: TEXT.title, to: links.workflows }, { label: title }]} title={title} description={description} />
      <QueryView query={policy} loading={<SkeletonDetail />}>
        {(data) => <EditorBody policy={data} {...body} />}
      </QueryView>
    </div>
  );
}
