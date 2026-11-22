import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { Button, Card, ChoiceCard, ConfirmDialog, Input, PageHeader, Panel, Select, Textarea } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { TICKET_AREA_LABELS } from '@/shared/components/platform';
import type { TicketArea, TicketCategory } from '@/shared/types/platform';
import { cn } from '@/shared/utils/cn';
import { staggerStyle } from '@/shared/utils/stagger';
import { createRequest, ROUTE_FOR_CATEGORY } from '@/features/platform/help-support/api/helpApi';
import { CATEGORY_TEXT, HELP_COMMON, NEW_REQUEST_TEXT, ROUTE_DESCRIPTIONS, ROUTE_LABELS } from '@/features/platform/help-support/content';
import type { HelpRequestInput, LinksProps } from '@/features/platform/help-support/types';

const TEXT = NEW_REQUEST_TEXT;
const CATEGORIES = Object.keys(CATEGORY_TEXT) as TicketCategory[];
type Step = 'category' | 'details';
type Errors = Partial<Record<'title' | 'description', string>>;

const EMPTY: HelpRequestInput = { category: 'academic', title: '', area: 'academic_workflows', caseRef: '', description: '' };
const AREAS = Object.keys(TICKET_AREA_LABELS) as TicketArea[];

function StepDots({ step }: { step: Step }) {
  return (
    <ol className="flex items-center gap-3 type-caption">
      {(Object.keys(TEXT.steps) as Step[]).map((id, index) => {
        const active = id === step;
        const done = step === 'details' && id === 'category';
        return (
          <li key={id} className="flex items-center gap-2">
            <span
              className={cn(
                'inline-flex size-6 items-center justify-center rounded-full type-label transition-colors duration-200',
                active ? 'bg-primary text-primary-fg' : done ? 'bg-success-soft text-success' : 'bg-surface-muted text-fg-muted',
              )}
            >
              {done ? <Icon name="check" size="xs" className="animate-check" /> : index + 1}
            </span>
            <span className={active ? 'font-semibold text-fg' : 'text-fg-muted'}>{TEXT.steps[id]}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** Two-step request form that routes by category. */
export function NewRequestScreen({ links }: LinksProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const navigate = useNavigate();
  const create = useMutation(createRequest);
  const [step, setStep] = useState<Step>('category');
  const [input, setInput] = useState<HelpRequestInput>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [confirming, setConfirming] = useState(false);
  const route = ROUTE_FOR_CATEGORY[input.category];

  const header = <PageHeader breadcrumbs={[{ label: HELP_COMMON.title, to: links.home }, { label: TEXT.title }]} title={TEXT.title} description={TEXT.description} />;

  if (!user.institutionId) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <Panel tone="info" icon>
          {TEXT.noInstitution}
        </Panel>
      </div>
    );
  }

  const review = () => {
    const next: Errors = {};
    if (!input.title.trim()) next.title = TEXT.required;
    if (!input.description.trim()) next.description = TEXT.required;
    setErrors(next);
    if (Object.keys(next).length === 0) setConfirming(true);
  };

  const submit = async () => {
    const ticket = await create.mutate(user, { ...input, title: input.title.trim(), description: input.description.trim(), caseRef: input.caseRef.trim() });
    toast.success(TEXT.sent);
    void navigate(links.request(ticket.id), { state: { created: true } });
  };

  return (
    <div className="flex flex-col gap-6">
      {header}
      <StepDots step={step} />
      {step === 'category' ? (
        <div key="category" className="animate-rise flex flex-col gap-4">
          <div role="radiogroup" aria-label={TEXT.steps.category} className="stagger grid grid-cols-1 gap-3 md:grid-cols-2">
            {CATEGORIES.map((category, index) => (
              <div key={category} style={staggerStyle(index)}>
                <ChoiceCard
                  className="h-full"
                  title={CATEGORY_TEXT[category].title}
                  description={CATEGORY_TEXT[category].description}
                  selected={input.category === category}
                  onSelect={() => setInput({ ...input, category })}
                />
              </div>
            ))}
          </div>
          <Panel key={route} tone="info" icon title={`${TEXT.routedTo}: ${ROUTE_LABELS[route]}`} className="animate-rise">
            {ROUTE_DESCRIPTIONS[route]}
          </Panel>
          <div className="flex justify-end">
            <Button onClick={() => setStep('details')}>
              {TEXT.next}
            </Button>
          </div>
        </div>
      ) : (
        <div key="details" className="animate-rise flex flex-col gap-4">
          <Card className="flex flex-col gap-4">
            <Input
              label={TEXT.fields.title}
              size="md"
              value={input.title}
              error={errors.title}
              onChange={(e) => {
                setInput({ ...input, title: e.target.value });
                setErrors({ ...errors, title: undefined });
              }}
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Select
                label={TEXT.fields.module}
                size="md"
                options={AREAS.map((value) => ({ value, label: TICKET_AREA_LABELS[value] }))}
                value={input.area}
                onChange={(e) => setInput({ ...input, area: e.target.value })}
              />
              <Input label={TEXT.fields.caseRef} size="md" value={input.caseRef} onChange={(e) => setInput({ ...input, caseRef: e.target.value })} />
            </div>
            <Textarea
              label={TEXT.fields.description}
              placeholder={TEXT.descriptionPlaceholder}
              hint={route === 'platform_support' ? TEXT.technicalHint : undefined}
              rows={5}
              value={input.description}
              error={errors.description}
              onChange={(e) => {
                setInput({ ...input, description: e.target.value });
                setErrors({ ...errors, description: undefined });
              }}
            />
          </Card>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
            <Button variant="secondary" leftIcon="arrowLeft" onClick={() => setStep('category')}>
              {TEXT.back}
            </Button>
            <Button leftIcon="send" onClick={review}>
              {TEXT.submit}
            </Button>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void submit()}
        pending={create.pending}
        tone="info"
        icon="send"
        title={TEXT.confirmTitle}
        description={TEXT.confirmText(ROUTE_LABELS[route])}
        summaryTone="info"
        summary={
          <ul className="flex flex-col gap-1">
            <li className="font-medium">{input.title}</li>
            <li>{`${CATEGORY_TEXT[input.category].title} · ${TICKET_AREA_LABELS[input.area]}`}</li>
          </ul>
        }
        confirmLabel={TEXT.submit}
        cancelLabel={HELP_COMMON.cancel}
      />
    </div>
  );
}
