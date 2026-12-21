# Frontend API integration status

This handoff records the backend operations currently called by frontend API modules in the `developer-B-api-integrations` branch. In real API mode (`VITE_ENABLE_MOCKS=false`), these calls use the shared Gale client. Mock mode remains available where noted by the API implementation.

## Student workspace

API module: `src/features/lifecycle/students/api/studentApi.ts`

| Method | Endpoint | Use |
|---|---|---|
| GET | `/api/v1/research-cases` | List the student's research cases. |
| GET | `/api/v1/research-cases/{caseId}` | Read case details. |
| GET | `/api/v1/research-cases/{caseId}/title/history` | Read paginated title history. |
| GET | `/api/v1/research-cases/{caseId}/timeline` | Read paginated case timeline. |
| GET | `/api/v1/research-cases/{caseId}/supervisors` | Read supervisor assignments. |
| GET, PUT | `/api/v1/research-cases/{caseId}/working-draft` | Read and save a working draft. |
| GET, POST | `/api/v1/research-cases/{caseId}/thesis-submissions` | List submissions and submit thesis versions. |
| GET | `/api/v1/correction-cycles` | Find correction cycles for a case. |
| GET | `/api/v1/correction-cycles/{cycleId}` | Read a correction cycle. |
| POST | `/api/v1/correction-cycles/{cycleId}/submit` | Submit corrected work. |
| POST, DELETE | `/api/v1/uploads`, `/api/v1/uploads/{uploadId}`, `/api/v1/uploads/{uploadId}/complete` | Reserve, cancel, and complete uploads used by thesis file workflows. |
| POST | `/api/v1/research-cases/{caseId}/title-proposals` | Submit a title proposal. |
| POST | `/api/v1/research-cases/{caseId}/title-amendments` | Request a title amendment. |

## Academic workspace

API module: `src/features/lifecycle/academic-workspace/api/academicApi.ts`

| Method | Endpoint | Use |
|---|---|---|
| GET | `/api/v1/research-cases` | Load case roster and work-queue context. |
| GET | `/api/v1/research-cases/{caseId}` | Read case detail. |
| GET | `/api/v1/research-cases/{caseId}/supervisors` | Read supervisors. |
| GET | `/api/v1/research-cases/{caseId}/thesis-submissions` | Read submitted versions. |
| GET | `/api/v1/reviews`, `/api/v1/reviews/{reviewId}` | Load review queues and review detail. |
| POST | `/api/v1/reviews/{reviewId}/approve`, `/api/v1/reviews/{reviewId}/return-for-revision` | Decide thesis reviews. |
| GET | `/api/v1/research-cases/{caseId}/title` | Read current title and available review actions. |
| POST | `/api/v1/research-cases/{caseId}/title-proposals/{proposalId}/approve` | Approve a title proposal. |
| POST | `/api/v1/research-cases/{caseId}/title-proposals/{proposalId}/request-changes` | Request title changes. |
| POST | `/api/v1/research-cases/{caseId}/title-amendments/{amendmentId}/decide` | Decide a title amendment. |
| GET | `/api/v1/correction-cycles`, `/api/v1/correction-cycles/{cycleId}` | Read correction-cycle context. |
| GET | `/api/v1/correction-verifications` | Load correction verification work. |
| POST | `/api/v1/correction-verifications/{verificationId}/verify`, `/api/v1/correction-verifications/{verificationId}/request-further-changes` | Verify corrections or request further changes. |

The Head of Department clearance workflow remains mock-backed end to end: the queue, case clearance details/history, and decisions do not use repository lifecycle endpoints in real mode. The backend does not currently expose the required clearance operations, and the decision API rejects the write in real mode.

## Graduate School

API module: `src/features/examination/graduate-school/api/researchCasesApi.ts`

| Method | Endpoint | Use |
|---|---|---|
| POST | `/api/v1/research-cases` | Open a case for an active enrolment. |
| GET | `/api/v1/research-cases/{caseId}` | Read visible case details. |
| GET | `/api/v1/research-cases/{caseId}/timeline` | Read paginated case history. |
| GET | `/api/v1/research-cases/{caseId}/title` | Read title state and available actions. |
| GET | `/api/v1/research-cases/{caseId}/title/history` | Read paginated title events. |
| POST | `/api/v1/research-cases/{caseId}/title-proposals/{proposalId}/approve` | Approve a title proposal. |
| POST | `/api/v1/research-cases/{caseId}/title-proposals/{proposalId}/request-changes` | Request changes to a title proposal. |
| GET | `/api/v1/graduate-school/submission-validation` | Load the submission validation queue. |
| GET | `/api/v1/graduate-school/submission-validation/{submissionId}` | Read validation detail. |
| POST | `/api/v1/graduate-school/submission-validation/{submissionId}/validate` | Validate a submission. |
| POST | `/api/v1/graduate-school/submission-validation/{submissionId}/return` | Return a submission with a reason. |

## Repository discovery

API module: `src/features/lifecycle/repository/api/repositoryApi.ts`

| Method | Endpoint | Use |
|---|---|---|
| GET | `/api/v1/repository/records` | Search published repository records with query, programme, academic-year, and visibility filters. |
| GET | `/api/v1/repository/records/{recordId}` | Read visible record metadata and current download availability. |
| GET | `/api/v1/repository/records/{recordId}/download` | Request a 60-second signed URL after the backend rechecks access and embargo status. |

The Graduate School research-case list still uses `useGraduateSchoolWorkflow` mock data. The activation form enrolment selector is also not yet backed by a real enrolment list.

## Not yet integrated into screens

The following endpoint groups have paths in `src/shared/api/endpoints.ts`, but are not yet connected end-to-end to the corresponding frontend screens:

- External examiner search, assignment, dispatch, reports, and correction dispatch.
- Defense eligibility, sessions, slots, and defense attempts/outcomes.
- Post-defense corrections and post-defense verifications.
- Academic final approval and repository processing actions (publish, withdraw, reinstate, and file correction).

An endpoint path in the shared map alone does not mean that its API call or screen workflow is integrated.

## Shared API infrastructure

- `src/shared/api/endpoints.ts` contains endpoint path builders.
- `src/shared/api/gale.ts` provides the shared HTTP client and envelope/error handling.
- Institution context is resolved and sent by the feature API modules for scoped operations.
- `Idempotency-Key` handling is used for supported writes that provide stable retry behavior.
