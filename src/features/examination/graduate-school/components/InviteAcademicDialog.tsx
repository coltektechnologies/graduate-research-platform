import { useEffect, useRef, useState } from 'react';
import { Button, Dialog, Input, Panel, Select } from '@/shared/components/ui';
import { useSession } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { AccessScope } from '@/shared/types/platform';
import { isEmail } from '@/shared/utils/email';
import { inviteAcademic, inviteScopes, type Affiliation } from '../api/academicInvitesApi';
import { getAcademicStructure, type AcademicStructure } from '../api/structureApi';
import { SUPERVISION_TEXT } from '../content/supervision';
import { useInstitutionId } from '../hooks/useStudents';

const TEXT = SUPERVISION_TEXT.invite;

const scopeKey = (scope: AccessScope) => (scope.kind === 'institution' ? 'institution' : `${scope.kind}:${scope.id}`);

const scopeName = (scope: AccessScope, structure: AcademicStructure | null) => {
  if (scope.kind === 'institution') return TEXT.institution;
  const unit =
    scope.kind === 'programme' ? structure?.programme(scope.id) : scope.kind === 'department' ? structure?.department(scope.id) : structure?.school(scope.id);
  return unit?.name ?? `${scope.kind[0]?.toUpperCase()}${scope.kind.slice(1)} ${scope.id.slice(0, 8)}`;
};

export interface SentInvite {
  name: string;
  email: string;
}

interface InviteAcademicDialogProps {
  open: boolean;
  onClose: () => void;
  onSent?: (invite: SentInvite) => void;
  /** Fix the affiliation (for example internal when adding a supervisor to a case). */
  affiliation?: Affiliation;
  /** Name to start with, such as what was typed in a search. */
  initialName?: string;
}

/** Invite an internal academic (supervisor) or an external examiner into the directory. */
export function InviteAcademicDialog({ open, onClose, onSent, affiliation: fixed, initialName = '' }: InviteAcademicDialogProps) {
  const institutionId = useInstitutionId();
  const toast = useToast();
  const capabilities = useSession().user?.access?.capabilities ?? [];
  const [chosenAffiliation, setAffiliation] = useState<Affiliation>('internal');
  const affiliation = fixed ?? chosenAffiliation;
  const scopes = inviteScopes(capabilities, affiliation);
  const [scope, setScope] = useState('');
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState('');
  const [academicTitle, setAcademicTitle] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [organization, setOrganization] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [problem, setProblem] = useState('');
  const [saving, setSaving] = useState(false);
  const [structure, setStructure] = useState<AcademicStructure | null>(null);
  const retry = useRef<{ fingerprint: string; key: string } | null>(null);

  useEffect(() => {
    if (!open || !institutionId) return;
    let live = true;
    getAcademicStructure(institutionId).then((value) => live && setStructure(value), () => undefined);
    return () => {
      live = false;
    };
  }, [open, institutionId]);

  const chosen = scopes.find((item) => scopeKey(item) === scope) ?? scopes[0];

  const submit = async () => {
    const next = { name: name.trim() ? undefined : TEXT.nameRequired, email: isEmail(email.trim()) ? undefined : TEXT.emailInvalid };
    setErrors(next);
    if (next.name || next.email) return;
    if (!chosen) {
      setProblem(TEXT.noScope);
      return;
    }
    const input = {
      affiliation,
      email,
      recipientName: name,
      scope: chosen,
      profile: { title: academicTitle, specialization, organizationLabel: affiliation === 'external' ? organization : undefined },
    };
    const fingerprint = JSON.stringify(input);
    if (retry.current?.fingerprint !== fingerprint) retry.current = { fingerprint, key: crypto.randomUUID() };
    setSaving(true);
    setProblem('');
    try {
      await inviteAcademic(institutionId, input, retry.current.key);
      retry.current = null;
      toast.success(TEXT.sent(name.trim()));
      onSent?.({ name: name.trim(), email: email.trim().toLowerCase() });
      setName('');
      setEmail('');
      setAcademicTitle('');
      setSpecialization('');
      setOrganization('');
      onClose();
    } catch (error) {
      setProblem(error instanceof Error ? error.message : TEXT.failed);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={fixed === 'internal' ? TEXT.supervisorTitle : fixed === 'external' ? TEXT.externalTitle : TEXT.title}
      description={fixed === 'internal' ? TEXT.supervisorDescription : fixed === 'external' ? TEXT.externalDescription : TEXT.description}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            {TEXT.cancel}
          </Button>
          <Button leftIcon="send" loading={saving} disabled={scopes.length === 0} onClick={() => void submit()}>
            {TEXT.send}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {!fixed && (
          <Select
            label={TEXT.affiliation}
            value={affiliation}
            onChange={(event) => {
              setAffiliation(event.target.value);
              setScope('');
            }}
            options={[
              { value: 'internal', label: TEXT.internal },
              { value: 'external', label: TEXT.external },
            ]}
          />
        )}
        <Select
          label={TEXT.scope}
          disabled={scopes.length === 0}
          value={chosen ? scopeKey(chosen) : ''}
          onChange={(event) => setScope(event.target.value)}
          options={scopes.length ? scopes.map((item) => ({ value: scopeKey(item), label: scopeName(item, structure) })) : [{ value: '', label: TEXT.noScope }]}
        />
        <Input label={TEXT.name} value={name} error={errors.name} onChange={(event) => setName(event.target.value)} />
        <Input type="email" leftIcon="mail" label={TEXT.email} value={email} error={errors.email} onChange={(event) => setEmail(event.target.value)} />
        <Input label={TEXT.academicTitle} placeholder={TEXT.titleHint} value={academicTitle} onChange={(event) => setAcademicTitle(event.target.value)} />
        <Input label={TEXT.specialization} value={specialization} onChange={(event) => setSpecialization(event.target.value)} />
        {affiliation === 'external' && (
          <Input label={TEXT.organization} placeholder={TEXT.organizationHint} value={organization} onChange={(event) => setOrganization(event.target.value)} />
        )}
      </div>
      {problem && (
        <Panel tone="danger" size="sm" className="mt-4">
          {problem}
        </Panel>
      )}
    </Dialog>
  );
}
