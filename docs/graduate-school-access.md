# Graduate School workspace access

The Graduate School workspace runs on the Gale backend. Sign in at `/sign-in` with a Graduate School Admin or Graduate School Staff account, then open `/app/graduate-school`. What each person can do comes from their backend permissions.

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

Graduation clearance and holds read and write the backend graduation endpoints. See `docs/api-integration-status.md` for what each screen calls.
