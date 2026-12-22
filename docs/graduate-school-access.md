# Graduate School workspace access

The Graduate School workspace is built for local mock use. `.env.local` is set to `VITE_ENABLE_MOCKS=true` so the Graduate School case and validation APIs use their seeded records. Sign in at `/sign-in` as `esi.kwarteng@uenr.edu.gh` with any password of at least 8 characters, then open `/app/graduate-school`. Examiner email invitations and backend reports are not sent to external services.

## Main pages

| Screen | Route |
|---|---|
| Dashboard | `/app/graduate-school` |
| Students | `/app/graduate-school/students` |
| Research cases | `/app/graduate-school/cases` |
| Supervisors & externals | `/app/graduate-school/supervisors` |
| Defenses overview | `/app/graduate-school/defenses` |
| Defense sessions | `/app/graduate-school/defenses/sessions` |
| Create defense session | `/app/graduate-school/defenses/new` |
| Repository processing | `/app/graduate-school/repository` |
| Administration | `/app/graduate-school/administration` |
| Operational reports | `/app/graduate-school/administration/reports` |
| Deadlines & escalations | `/app/graduate-school/administration/escalations` |
| Exports | `/app/graduate-school/administration/exports` |
| Support | `/app/help` |

Open student, research case, supervisor, defense, and repository details from their list pages. Their routes include IDs and are registered in the Graduate School route group.

## Other registered workflows

- Intake: `/app/graduate-school/administration/intake`
- Submission vetting: `/app/graduate-school/administration/vetting`
- External dispatch: `/app/graduate-school/administration/external-dispatch`
- External dispatch record: `/app/graduate-school/administration/external-dispatch/:caseId`
- External report processing: `/app/graduate-school/administration/external-dispatch/:caseId/report`
- External identity resolution: `/app/graduate-school/administration/external-identity`
- Examiner invitations: `/app/graduate-school/administration/examiners/invitations`
- Assign internal supervisors: `/app/graduate-school/cases/:caseId/supervisors/assign`
- Reassign an internal supervisor: `/app/graduate-school/cases/:caseId/supervisors/:supervisorId/reassign`
- Examiner nomination: `/app/graduate-school/administration/examiners/:nominationId`
- Correction cycle: `/app/graduate-school/cases/:caseId/corrections/:cycleId`
- Post-defense correction clearance: `/app/graduate-school/cases/:caseId/corrections/clearance`
- Academic final approval: `/app/graduate-school/administration/final-approval/:caseId`
- Graduation queue: `/app/graduate-school/administration/graduation`

Defense session detail, student outcome, reschedule and re-defense actions are linked from `/app/graduate-school/defenses/sessions`. Repository record processing is linked from `/app/graduate-school/repository`.

The graduation queue uses sample eligibility data. Eligible-record confirmation and the bulk eligibility check are mock actions; they do not record an official award or change a backend record.
