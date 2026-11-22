import type { Incident, PlatformService } from '@/shared/types/platform';
import { createTable } from '../db/table';

const SERVICES: PlatformService[] = [
  { id: 'svc_web', name: 'Web application', state: 'operational', availability: '99.98%', incidentId: null },
  { id: 'svc_auth', name: 'API & authentication', state: 'operational', availability: '99.99%', incidentId: null },
  { id: 'svc_db', name: 'Database / tenant data', state: 'operational', availability: '99.97%', incidentId: null },
  { id: 'svc_storage', name: 'Object storage', state: 'operational', availability: '99.95%', incidentId: null },
  { id: 'svc_notifications', name: 'Email & notifications', state: 'degraded', availability: '97.40%', incidentId: 'inc_026' },
  { id: 'svc_jobs', name: 'Background jobs', state: 'operational', availability: '99.90%', incidentId: null },
  { id: 'svc_elevation', name: 'Support elevation service', state: 'operational', availability: '100%', incidentId: null },
];

/** Platform services and their current state. */
export const servicesTable = createTable<PlatformService>('Service', SERVICES);

const INCIDENTS: Incident[] = [
  {
    id: 'inc_026',
    reference: 'INC-026',
    serviceId: 'svc_notifications',
    title: 'Delayed outbound notification delivery',
    state: 'mitigating',
    startedAt: '2026-11-10T09:21:00Z',
    detection: 'Detected automatically',
    impact: 'Current impact: delayed email and in-app delivery',
    userImpact: 'Email messages are delayed for some institutions. In-app notifications remain visible. No academic workflow data has been lost.',
    affectedInstitutions: 3,
    failedDeliveries: 12,
    linkedTickets: 2,
    timeline: [
      { id: 'tl_026_1', at: '2026-11-10T09:21:00Z', text: 'Latency threshold exceeded' },
      { id: 'tl_026_2', at: '2026-11-10T09:34:00Z', text: 'Provider timeout confirmed' },
      { id: 'tl_026_3', at: '2026-11-10T09:52:00Z', text: 'Retry queue enabled' },
      { id: 'tl_026_4', at: '2026-11-10T10:05:00Z', text: 'Delivery rate improving' },
    ],
    resolvedAt: null,
  },
  {
    id: 'inc_025',
    reference: 'INC-025',
    serviceId: 'svc_storage',
    title: 'Slow thesis file downloads',
    state: 'resolved',
    startedAt: '2026-10-18T13:02:00Z',
    detection: 'Reported by Platform Support',
    impact: 'Downloads above 20 MB were slow',
    userImpact: 'Large thesis downloads took longer than usual. No files were lost or changed.',
    affectedInstitutions: 2,
    failedDeliveries: 0,
    linkedTickets: 1,
    timeline: [
      { id: 'tl_025_1', at: '2026-10-18T13:02:00Z', text: 'Download latency reported' },
      { id: 'tl_025_2', at: '2026-10-18T13:40:00Z', text: 'Storage node rebalanced' },
      { id: 'tl_025_3', at: '2026-10-18T14:10:00Z', text: 'Resolved' },
    ],
    resolvedAt: '2026-10-18T14:10:00Z',
  },
];

/** Service incidents, newest first. */
export const incidentsTable = createTable<Incident>('Incident', INCIDENTS);
