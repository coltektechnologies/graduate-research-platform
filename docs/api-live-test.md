# Live API test, 24 December 2026

Every operation in the Gale API spec (261) was called with each UENR-DEV account: Institution Administrator (IA), Graduate School Administrator (GSA), Graduate School Staff (GSS) and Repository Officer (RO).

**How writes were tested without changing anything.** Writes were sent with a random record ID in the path, or with an empty body where the spec requires fields, so the backend had to refuse them before acting. Writes that could act on an empty body, and every password-recovery, email-verification, invitation-email and sign-in-factor endpoint, were skipped, as the backend team asked.

**Result for writes.** Every write answered `400 Request validation failed` (or `404` for the random ID) for all four accounts, including platform-only writes. The backend validates the body before it checks permission, so these probes prove each write endpoint exists and is reachable, but not which role may perform it. Only a real write with valid data can prove that.

**Reading the table.** ✓ = allowed. ✗ 403 = this role is refused. 404 † = the call used a random ID because the institution has no such record yet (no students, cases, theses, defenses or repository records), so it proves nothing about access.

## Accounts

| Account | Backend role | Capabilities the backend grants |
|---|---|---|
| Institution Administrator | `institution_admin` | `role.assign`, `scope.assign`, `support.handle`, `support_access.govern`, `audit.view`, `academic_structure.read`, `academic_structure.manage`, `calendar.read`, `calendar.manage` |
| Graduate School Administrator | `graduate_school_admin` | `role.assign`, `scope.assign`, `academic_directory.read`, `academic_structure.read` |
| Graduate School Staff | `graduate_school_staff` | `academic_structure.read` |
| Repository Officer | `repository_officer` | `academic_structure.read` |

## Reads, by account

| Area | Endpoint | IA | GSA | GSS | RO |
|---|---|---|---|---|---|
| Foundation | `` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Notifications | `/notifications` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Notifications | `/notifications/{notificationId}` | ✓ 200 | 404 | 404 | 404 |
| Authentication | `/auth/session` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Authentication | `/me/sessions` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Platform Administration | `/platform/institutions` | ✗ 403 | ✗ 403 | ✗ 403 | ✗ 403 |
| Initial Institution Administrator | `/platform/institutions/{institutionId}/initial-admin` | ✗ 403 | ✗ 403 | ✗ 403 | ✗ 403 |
| Current actor | `/me` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Current actor | `/me/contexts` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Academic Structure | `/institutions/{institutionId}/schools` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Academic Structure | `/institutions/{institutionId}/departments` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Academic Structure | `/institutions/{institutionId}/programmes` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Academic Structure | `/institutions/{institutionId}/programmes/{programmeId}` | ✓ 200 | ✓ 200 | ✓ 200 | 404 |
| Academic Structure | `/institutions/{institutionId}/academic-years` | ✓ 200 | ✗ 403 | ✗ 403 | ✗ 403 |
| Academic Structure | `/institutions/{institutionId}/academic-years/{yearId}/terms` | ✓ 200 | ✗ 403 | ✗ 403 | ✗ 403 |
| Institution Configuration | `/institutions/{institutionId}` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Institution Configuration | `/institutions/{institutionId}/configuration` | ✓ 200 | ✗ 403 | ✗ 403 | ✗ 403 |
| Reminders | `/reminders/rules` | ✓ 200 | ✗ 403 | ✗ 403 | ✗ 403 |
| Academic Directory | `/academics` | ✗ 403 | ✓ 200 | ✗ 403 | ✗ 403 |
| Academic Directory | `/academics/{academicId}` | ✗ 403 † | 404 † | ✗ 403 † | ✗ 403 † |
| Academic Directory | `/academics/{academicId}/assignments` | ✗ 403 † | 404 † | ✗ 403 † | ✗ 403 † |
| Academic Directory | `/academics/external-examiners/{academicIdentityId}/assignments` | ✗ 403 † | 404 † | ✗ 403 † | ✗ 403 † |
| Graduate School processing | `/graduate-school/submission-validation` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Graduate School processing | `/graduate-school/external-dispatch` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Graduate School processing | `/graduate-school/submission-validation/{submissionId}` | 404 † | 404 † | 404 † | 404 † |
| External examination | `/external-examiners/search` | ✗ 403 | ✓ 200 | ✗ 403 | ✗ 403 |
| External examination | `/external-invitations` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| External examination | `/external-invitations/{invitationId}` | 404 † | 404 † | 404 † | 404 † |
| External examination | `/external-assignments` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| External examination | `/external-assignments/{assignmentId}` | 404 † | 404 † | 404 † | 404 † |
| External examination | `/external-assignments/{assignmentId}/thesis-download` | 404 † | 404 † | 404 † | 404 † |
| External examination | `/external-reports/{reportId}` | 404 † | 404 † | 404 † | 404 † |
| Institution Users | `/institution-users` | ✓ 200 | ✓ 200 | ✗ 403 | ✗ 403 |
| Institution Users | `/institution-users/{membershipId}` | ✓ 200 | 404 | ✗ 403 | ✗ 403 |
| Profile governance | `/me/profile` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Profile governance | `/me/official-detail-change-requests` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Profile governance | `/profile-change-requests` | ✓ 200 | ✗ 403 | ✗ 403 | ✗ 403 |
| Profile governance | `/profile-change-requests/{requestId}` | 404 † | ✗ 403 † | ✗ 403 † | ✗ 403 † |
| Platform Administration | `/platform/institutions/{institutionId}` | ✗ 403 | ✗ 403 | ✗ 403 | ✗ 403 |
| Platform Administration | `/platform/institutions/{institutionId}/onboarding` | ✗ 403 | ✗ 403 | ✗ 403 | ✗ 403 |
| Platform Administration | `/platform/institutions/{institutionId}/lifecycle` | ✗ 403 | ✗ 403 | ✗ 403 | ✗ 403 |
| Platform Administration | `/institution-onboarding` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Platform Administration | `/institution-onboarding/{institutionId}` | 404 | 404 | 404 | 404 |
| Platform Administration | `/platform/health` | ✗ 403 | ✗ 403 | ✗ 403 | ✗ 403 |
| Platform Administration | `/platform/audit` | ✗ 403 | ✗ 403 | ✗ 403 | ✗ 403 |
| Platform Administration | `/platform/audit/{eventId}` | 400 | 400 | 400 | 400 |
| Platform Administration | `/platform/staff` | ✗ 403 | ✗ 403 | ✗ 403 | ✗ 403 |
| Platform Administration | `/platform/staff/{staffId}` | ✗ 403 † | ✗ 403 † | ✗ 403 † | ✗ 403 † |
| Platform Administration | `/platform/settings` | ✗ 403 | ✗ 403 | ✗ 403 | ✗ 403 |
| Support | `/support/routing` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Support | `/support/tickets` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Support | `/support/tickets/{ticketId}` | 404 † | 404 † | 404 † | 404 † |
| Temporary support access | `/support-access/requests` | ✓ 200 | ✗ 403 | ✗ 403 | ✗ 403 |
| Temporary support access | `/support-access/requests/{requestId}` | 404 † | ✗ 403 † | ✗ 403 † | ✗ 403 † |
| Temporary support access | `/support-access/sessions/{sessionId}/activity` | 404 | ✗ 403 | ✗ 403 | ✗ 403 |
| Institution audit | `/audit` | ✓ 200 | ✗ 403 | ✗ 403 | ✗ 403 |
| Institution audit | `/audit/{eventId}` | ✓ 200 | ✗ 403 | ✗ 403 | ✗ 403 |
| Reporting | `/reports/operational` | ✗ 403 | ✗ 403 | ✗ 403 | ✗ 403 |
| Reporting | `/reports/management` | ✗ 403 | ✗ 403 | ✗ 403 | ✗ 403 |
| Reporting | `/exports/{exportId}` | 503 † | 503 † | 503 † | 503 † |
| Reporting | `/exports/{exportId}/download` | 503 † | 503 † | 503 † | 503 † |
| Students and enrolments | `/students` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Students and enrolments | `/students/{studentProfileId}` | 404 † | 404 † | 404 † | 404 † |
| Students and enrolments | `/students/{studentProfileId}/enrolments` | 404 † | 404 † | 404 † | 404 † |
| Students and enrolments | `/enrolments/{enrolmentId}` | 404 † | 404 † | 404 † | 404 † |
| Research cases | `/research-cases` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Research cases | `/research-cases/{caseId}` | 404 † | 404 † | 404 † | 404 † |
| Research cases | `/research-cases/{caseId}/timeline` | 404 † | 404 † | 404 † | 404 † |
| Research titles | `/research-cases/{caseId}/title` | 404 † | 404 † | 404 † | 404 † |
| Research titles | `/research-cases/{caseId}/title/history` | 404 † | 404 † | 404 † | 404 † |
| Research supervisors | `/research-cases/{caseId}/supervisors/requirements` | 404 † | 404 † | 404 † | 404 † |
| Research supervisors | `/research-cases/{caseId}/supervisors` | 404 † | 404 † | 404 † | 404 † |
| Research working drafts | `/research-cases/{caseId}/working-draft` | 404 † | 404 † | 404 † | 404 † |
| Research uploads | `/uploads/{uploadId}/download` | 404 † | 404 † | 404 † | 404 † |
| Thesis submissions | `/research-cases/{caseId}/thesis-submissions` | 404 † | 404 † | 404 † | 404 † |
| Thesis submissions | `/thesis-submissions/{submissionId}` | 404 † | 404 † | 404 † | 404 † |
| Thesis versions | `/thesis-versions/{versionId}` | 404 † | 404 † | 404 † | 404 † |
| Thesis versions | `/thesis-versions/{versionId}/download` | 404 † | 404 † | 404 † | 404 † |
| Internal reviews | `/reviews` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Internal reviews | `/reviews/{reviewAssignmentId}` | 404 † | 404 † | 404 † | 404 † |
| Corrections | `/research-cases/{caseId}/correction-cycles/routing-preview/{reportId}` | 404 † | 404 † | 404 † | 404 † |
| Corrections | `/correction-cycles` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Corrections | `/correction-cycles/{cycleId}` | 404 † | 404 † | 404 † | 404 † |
| Corrections | `/correction-cycles/{cycleId}/report` | 404 † | 404 † | 404 † | 404 † |
| Corrections | `/correction-cycles/{cycleId}/submissions/{submissionId}/download` | 404 † | 404 † | 404 † | 404 † |
| Correction verification | `/correction-verifications` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Correction verification | `/correction-verifications/{assignmentId}` | 404 † | 404 † | 404 † | 404 † |
| Defense | `/defense/eligibility` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Defense | `/defense-sessions` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Defense | `/defense-sessions/{sessionId}` | 404 | 404 | 404 | 404 |
| Defense | `/defense-attempts/{attemptId}` | 404 † | 404 † | 404 † | 404 † |
| Defense | `/defense-attempts/{attemptId}/report` | 404 † | 404 † | 404 † | 404 † |
| Post-defense corrections | `/post-defense-corrections` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Post-defense corrections | `/post-defense-corrections/{cycleId}` | 404 † | 404 † | 404 † | 404 † |
| Post-defense corrections | `/post-defense-corrections/{cycleId}/submissions/{submissionId}/download` | 404 † | 404 † | 404 † | 404 † |
| Post-defense verification | `/post-defense-verifications` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Post-defense verification | `/post-defense-verifications/{assignmentId}` | 404 † | 404 † | 404 † | 404 † |
| Academic completion | `/research-cases/{caseId}/academic-final-approval` | 404 † | 404 † | 404 † | 404 † |
| Academic completion | `/research-cases/{caseId}/academic-final-approval/file` | 404 † | 404 † | 404 † | 404 † |
| Repository discovery | `/repository/records` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Repository discovery | `/repository/records/{recordId}` | 404 † | 404 † | 404 † | 404 † |
| Repository discovery | `/repository/records/{recordId}/download` | 404 † | 404 † | 404 † | 404 † |
| Repository processing | `/repository/processing-queue` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Institutional holds | `/enrolments/{enrolmentId}/holds` | 404 † | 404 † | 404 † | 404 † |
| Graduation | `/graduation/queue` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Graduation | `/graduation/records` | ✓ 200 | ✓ 200 | ✓ 200 | ✓ 200 |
| Graduation | `/graduation/{enrolmentId}` | 404 † | 404 † | 404 † | 404 † |

## What the reads show

| Area | Institution Admin | GS Admin | GS Staff | Repository Officer |
|---|---|---|---|---|
| Academic structure (schools, departments, programmes) | ✓ | ✓ | ✓ | ✓ |
| Academic years and terms | ✓ | ✗ | ✗ | ✗ |
| Institution configuration, reminder rules | ✓ | ✗ | ✗ | ✗ |
| Academic directory, external examiner search | ✗ | ✓ | ✗ | ✗ |
| Institution users | ✓ | ✓ (list only) | ✗ | ✗ |
| Profile-change requests, support access, institution audit | ✓ | ✗ | ✗ | ✗ |
| Operational and management reports | ✗ | ✗ | ✗ | ✗ |
| Exports | 503 for everyone: the export service is switched off on this deployment |
| Platform administration | ✗ for all: needs a platform account with authenticator verification |
| Students, research cases, reviews, corrections, defenses, post-defense, repository, graduation queues | ✓ (empty) | ✓ (empty) | ✓ (empty) | ✓ (empty) |

## Findings

1. **Reports.** All four accounts get `403 Current institution authority is required`. The spec makes report access a separate grant, and the role catalogue lists `report_exporter`. The Institution Admin can assign it to a member with `POST /institution-users/{membershipId}/roles`, which sends no email.
2. **Exports.** `/exports` answers `503 Service is temporarily unavailable`: the export service is off on this deployment. That is for the backend team.
3. **Students and enrolments.** `POST /students` needs "institution-wide student creation and covered-programme enrolment creation grants", and admission "is controlled by deployment gates" (503 when off). None of the four accounts shows such a grant. The spec does not name the role that carries it.
4. **Academic years.** Only the Institution Admin can read them ("institution-scope calendar authority"). Creating a defense session needs an academic year and term, so the Graduate School accounts cannot create one without that grant.
5. **No records.** The institution has no students, enrolments, cases, theses, defenses or repository records, so every detail endpoint can only return 404 until a student is admitted.

## Who creates whom, and who connects to whom

From the requirements document (chapter 4.6 *User provisioning*, chapter 5 *Identity and enrolment*, chapter 6 *Role catalogue*) and the API spec:

```
Platform Administrator (COLTEK, platform account + authenticator)
│   POST /platform/institutions                    creates the institution
│   POST /platform/institutions/{id}/initial-admin names its first administrator
│   POST /platform/staff/invitations               invites Platform Support / Operations staff
▼
Institution Administrator
│   POST /institutions/{id}/schools|departments|programmes|academic-years   academic structure
│   PATCH /institutions/{id}/configuration          workflows, terminology, branding, rules
│   POST /institution-users/invitations             invites staff with a first role
│   POST /institution-users/{membershipId}/roles    gives an existing member more roles
│        (graduate_school_admin, graduate_school_staff, graduate_school_management,
│         repository_officer, report_exporter, hold_manager, graduation_officer,
│         academic_coordinator, academic_final_approver, title_amendment_finalizer,
│         support_handler, academic_directory_reader, submission_validation_queue_reader)
▼
Graduate School (with the student creation and enrolment grants)
│   POST /students                                  creates the student and sends their invitation
│   POST /students/{id}/enrolments                  enrols them in a programme
│   POST /research-cases                            opens the research case for that enrolment
│   POST /research-cases/{caseId}/supervisors       connects supervisors (academics) to the case
│   POST /research-cases/{caseId}/external-assignments            assigns an external examiner
│   POST /graduate-school/external-dispatch/{caseId}/dispatch     sends the thesis and the examiner's invitation
│   POST /defense-sessions                          schedules defenses and panels
▼
Student ── proposes a title, uploads and submits the thesis, answers corrections
Supervisor ── reviews submissions, verifies corrections, approves titles
External Examiner ── accepts the invitation, downloads the thesis, submits a report
Repository Officer ── processes and publishes the final thesis
Graduation officer / hold manager ── clears holds and records graduation
```

The requirements add two rules that shape the connections:

- A person is one profile per institution, reused across enrolments and roles (BR-010). Identifiers such as an index number belong to the enrolment, not the person (BR-011).
- Role names are bundles. The server checks individual permissions (chapter 6.6), which is why each account above carries only the capabilities it was granted.

## Re-test, 28 December 2026

The backend team updated the API. The spec now has 262 operations: one added, 31 changed, none removed, no schema changes. Every operation was called again with the four UENR-DEV accounts, using real record IDs for reads; writes were only sent in ways the backend must refuse (random record ID, or an empty body where fields are required).

### What changed in the API

| Area | Change |
|---|---|
| New endpoint | `GET /institution-users/role-options?kind=&id=` lists the personnel roles and responsibilities the signed-in person may give at a scope. |
| Academic invitations | `POST /institution-users/invitations` accepts `purpose: "academic"` with `affiliation: internal \| external`, a scope and an optional profile. Acceptance can return `academic_registered`. |
| Roles | Academic Final Approver, Graduation Officer, Hold Manager and Title Amendment Finaliser can no longer be invited or assigned. Their work moved to Graduate School Staff and Administrators. |
| Final approval | Two steps: the Primary Supervisor sends `action: "supervisor_signoff"`, then GS Staff or an Administrator sends `action: "approve"`. New field `supervisorSignoffId`. |
| Graduation | Two steps: GS Staff or an Administrator sends `action: "prepare"` (returns a `preparationId`); only an Administrator sends `action: "confirm"`. There is no endpoint to list preparations. |
| Holds | Placed and cleared by scoped GS Staff or an Administrator. |
| Examiner count | `requiredExaminerCount` on programmes; `externalExamination` (institution default and per-qualification overrides) in configuration. `titleAmendmentPolicy` is now read-only. |
| Queues | Validation and dispatch rows carry `examinerRequirement`, `examinerSlotsOccupied`, `examinerReportsReceived`. |
| Titles | A student may withdraw a pending amendment (`decision: "withdraw"`); new status `withdrawn`, history kind `amendment_withdrawn`. |
| Defense eligibility | New fields `originalExaminationComplete`, `sourceReportIds`, `pendingCorrectionReportIds`. |

### Accounts now

| Account | Roles | Scope | New capabilities |
|---|---|---|---|
| Institution Administrator | `institution_admin` | Institution | `academic.internal_invite` |
| Graduate School Administrator | `graduate_school_admin`, `graduate_school_management`, `report_exporter` | Institution and one school (the last two roles: school only) | `academic.internal_invite`, `academic.external_invite`, `academic.external_directory_read`, `graduation.prepare` |
| Graduate School Staff | `graduate_school_staff` | One programme | the same four, for the programme |
| Repository Officer | `repository_officer` | One department | none |

### Reads that changed since 24 December

| Endpoint | IA | GSA | GSS | RO |
|---|---|---|---|---|
| `/students` | 0 | 3 | 3 | 0 |
| `/research-cases` | 0 | 5 | 3 | 0 |
| `/graduation/queue` | 0 | 6 | 4 | 0 |
| `/graduation/{enrolmentId}`, `/enrolments/{id}/holds` | 404 | ✓ | ✓ | 404 |
| `/external-examiners/search` | ✗ 403 | ✓ | ✓ (was 403) | ✗ 403 |
| `/institution-users/role-options` (new) | ✓ | ✓ | ✗ 403 | ✗ 403 |
| `/reports/*` institution-wide | ✗ 403 | ✗ 403 | ✗ 403 | ✗ 403 |
| `/reports/*` for the GSA's school | – | ✓ | – | – |
| `/exports/{id}` (random ID) | 404 (was 503) | 404 | 404 | 404 |

The academic directory is still empty, so supervisors cannot be assigned until academics are invited; GS roles still cannot read academic years. All five cases are at `research_active`, next action `assign_supervisors`.

### Still open with the backend team

1. Graduation preparations cannot be listed, so an Administrator cannot confirm a preparation made by Staff; the frontend lets Staff prepare and has Administrators prepare and confirm in one step.
2. Invitation emails link to `https://graduate-research-platform.vercel.app/accept-invitation#token=…` even when testing locally; the link address cannot be chosen per request.
