import { useState } from 'react';
import { Accordion, Button, Card, CardHeader, ConfirmDialog, Input, PageHeader, Textarea } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { sendPlatformQuestion } from '@/features/platform/help-support/api/helpApi';
import { HELP_COMMON, OPERATIONS_HELP_TEXT } from '@/features/platform/help-support/content';

const TEXT = OPERATIONS_HELP_TEXT;

interface Message {
  subject: string;
  body: string;
}

const EMPTY: Message = { subject: '', body: '' };

function AskPlatformAdmin() {
  const user = useCurrentUser();
  const toast = useToast();
  const question = useMutation(sendPlatformQuestion);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<Message>(EMPTY);
  const [showErrors, setShowErrors] = useState(false);

  const send = async () => {
    if (!message.subject.trim() || !message.body.trim()) {
      setShowErrors(true);
      return;
    }
    await question.mutate(user, message.subject.trim());
    setOpen(false);
    setMessage(EMPTY);
    setShowErrors(false);
    toast.success(TEXT.sent);
  };

  return (
    <Card className="flex flex-col gap-3">
      <CardHeader className="mb-0" title={TEXT.contactTitle} description={TEXT.contactText} />
      <Button className="w-fit" leftIcon="mail" onClick={() => setOpen(true)}>
        {TEXT.contactAction}
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => void send()}
        pending={question.pending}
        tone="info"
        icon="mail"
        title={TEXT.dialogTitle}
        description={TEXT.dialogText}
        confirmLabel={TEXT.sendAction}
        cancelLabel={HELP_COMMON.cancel}
      >
        <div className="flex flex-col gap-3">
          <Input
            label={TEXT.subject}
            size="md"
            value={message.subject}
            error={showErrors && !message.subject.trim() ? TEXT.required : undefined}
            onChange={(e) => setMessage({ ...message, subject: e.target.value })}
          />
          <Textarea
            label={TEXT.message}
            rows={4}
            value={message.body}
            error={showErrors && !message.body.trim() ? TEXT.required : null}
            onChange={(e) => setMessage({ ...message, body: e.target.value })}
          />
        </div>
      </ConfirmDialog>
    </Card>
  );
}

/** Help for the read-only operations workspace. */
export function OperationsHelpScreen() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card className="animate-rise">
          <CardHeader title={TEXT.guidesTitle} />
          <Accordion items={TEXT.guides.map((guide) => ({ id: guide.id, title: guide.question, content: guide.answer }))} defaultOpenId={TEXT.guides[0].id} />
        </Card>
        <div className="animate-rise">
          <AskPlatformAdmin />
        </div>
      </div>
    </div>
  );
}
