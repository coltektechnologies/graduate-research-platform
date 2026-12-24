import { useRef, useState } from 'react';
import { ApiError } from '@/shared/api';
import { isEmail } from '@/shared/utils/email';
import type { Deadlines, ExaminerChoice } from '../api/externalApi';
import { EXTERNAL_TEXT } from '../content/external';

/* Helpers shared by the external examination and correction screens. */

const TEXT = EXTERNAL_TEXT;

export const errorText = (error: unknown) =>
  error instanceof ApiError && error.status === 409 ? TEXT.common.conflict : error instanceof Error ? error.message : String(error);

/** One idempotency key per identical command, so a retried request is not recorded twice. */

export function useRetryKey() {
  const ref = useRef<{ fingerprint: string; key: string } | null>(null);
  return {
    keyFor: (fingerprint: string) => {
      if (ref.current?.fingerprint !== fingerprint) ref.current = { fingerprint, key: crypto.randomUUID() };
      return ref.current.key;
    },
    done: () => {
      ref.current = null;
    },
  };
}


export const isMissing = (error: unknown) => error instanceof ApiError && (error.status === 404 || error.status === 403);


export const dateInput = (offsetDays: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

/** End of the chosen day, local time. */

export const endOfDay = (value: string) => new Date(`${value}T23:59:00`).toISOString();


export function useDeadlines() {
  const [response, setResponse] = useState(dateInput(7));
  const [report, setReport] = useState(dateInput(42));
  const valid = response !== '' && report !== '' && new Date(endOfDay(response)) > new Date() && report > response;
  const value: Deadlines | null = valid ? { responseDueAt: endOfDay(response), reportDueAt: endOfDay(report) } : null;
  return { response, report, setResponse, setReport, valid, value };
}


export const choiceValid = (choice: ExaminerChoice) => choice.examinerName.trim() !== '' && isEmail(choice.email.trim());

/** Directory search plus name and email. The backend needs an email even for a directory academic. */

export const EMPTY_CHOICE: ExaminerChoice = { email: '', examinerName: '' };

