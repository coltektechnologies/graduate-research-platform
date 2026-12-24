// Shared research lifecycle views used by the student and academic workspaces. Owner: Developer B.
export {
  AttentionBadge,
  ClearanceStatusBadge,
  CorrectionStatusBadge,
  RepositoryAccessBadge,
  ReviewStatusBadge,
  StageBadge,
  TitleStatusBadge,
  VersionStatusBadge,
} from './badges';
export { CaseProgress, type CaseProgressProps } from './CaseProgress';
export {
  ATTENTION_LABELS,
  CLEARANCE_STATUS_LABELS,
  CORRECTION_ROUTE_LABELS,
  CORRECTION_SOURCE_LABELS,
  CORRECTION_STATUS_LABELS,
  dueLabel,
  LIFECYCLE_TEXT,
  REPOSITORY_ACCESS_LABELS,
  REVIEW_STATUS_LABELS,
  STAGE_LABELS,
  SUPERVISOR_ROLE_LABELS,
  TITLE_STATUS_LABELS,
  VERSION_STATUS_LABELS,
} from './content';
export { downloadStoredFile, MAX_FILE_BYTES, validateThesisFile } from './filePicker';
export { useFileDownload } from './useFileDownload';
export { ThesisFilePicker, type ThesisFilePickerProps } from './ThesisFilePicker';
export {
  actionOwnerLabel,
  attentionLabel,
  attentionTone,
  CASE_STAGES,
  enrolmentStatusLabel,
  humanise,
  nextActionLabel,
  stageLabel,
  stageTone,
  titleStateLabel,
  type BackendCaseStage,
} from './caseLabels';
