// Shared views for platform operations: service health, incidents and audit.
export { AuditList, type AuditListProps } from './AuditList';
export { AuditCategoryBadge, AuditEventView, type AuditEventViewProps } from './AuditEventView';
export {
  ACCESS_STATUS_LABELS,
  AUDIT_CATEGORY_LABELS,
  HEALTH_SIGNAL_LABELS,
  INCIDENT_STATE_LABELS,
  LIFECYCLE_LABELS,
  PLATFORM_VIEW_TEXT,
  SERVICE_STATE_LABELS,
  SERVICE_TONES,
  TICKET_AREA_LABELS,
  TICKET_CATEGORY_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
} from './content';
export { IncidentDetail, type IncidentDetailProps } from './IncidentDetail';
export { SessionCountdown, type SessionCountdownProps } from './SessionCountdown';
export { HealthSignalBadge, LifecycleBadge } from './InstitutionBadges';
export { AccessStatusBadge, TicketPriorityBadge, TicketStatusBadge } from './SupportBadges';
export {
  PlatformStatusBanner,
  ServiceGrid,
  ServiceStateBadge,
  type PlatformStatusBannerProps,
  type ServiceGridProps,
} from './ServiceHealth';
