# CreditSight+ — Feature Specification

**Companion to:** SPEC.md
**Purpose:** Full feature inventory, organized by persona and priority, for scoping and build sequencing.

---

## 1. Applicant Portal Features

| # | Feature | Description |
|---|---|---|
| 1 | Sign-up & profile creation | Employment type selection (gig / informal / small merchant), basic KYC fields |
| 2 | Financial record upload | UPI statement (CSV), utility bills (PDF), gig-platform earnings export |
| 3 | Async scoring pipeline | Background job parses records and generates a score; UI shows a "processing" state |
| 4 | Score dashboard | 0–900 score, risk tier badge (Low/Medium/High), visual breakdown of contributing factors |
| 5 | Plain-language explanation | AI-generated narrative translating SHAP values into human terms |
| 6 | AI chat assistant | Ask "why is my score X" / "how do I improve it," grounded in the applicant's own data via RAG |
| 7 | Score history & re-scoring | Re-upload updated records, see score trend over time (line chart) |
| 8 | Improvement suggestions | Actionable, feature-specific tips tied directly to the lowest-contributing SHAP features |
| 9 | Document status tracker | Per-uploaded-file status: uploaded → parsing → parsed / failed, with error reason if parsing fails |
| 10 | Score simulator ("what-if" tool) | Let the applicant adjust a hypothetical input (e.g. "if my income was 20% more consistent") and see a *projected* score shift, computed by re-running the model on the modified feature vector |
| 11 | Notification center | In-app notices when a new score is ready, a document fails parsing, or an officer takes action on their application |
| 12 | Privacy/data controls | View what data has been uploaded, delete a specific financial record and trigger re-scoring |

## 2. Loan Officer Portal Features

| # | Feature | Description |
|---|---|---|
| 13 | Applicant queue | List view of all applicants in their org, sortable/filterable by score, risk tier, date, employment type |
| 14 | Applicant detail view | Full score breakdown, SHAP feature chart, employment context, uploaded document list |
| 15 | AI-generated risk narrative | Auto-written summary grounded strictly in SHAP data, regenerable on demand |
| 16 | AI investigation chat | Follow-up questions about a specific applicant, scoped only to that applicant's documents |
| 17 | Citation-backed answers | Every AI chat response links back to the specific document chunk it pulled from |
| 18 | Decision recording | Approve / reject / flag, with notes saved to `OfficerAction` |
| 19 | Side-by-side applicant comparison | Select 2–3 applicants and compare their score breakdowns in one view (useful when an officer is working through a batch) |
| 20 | Saved filters/views | Officer can save a custom queue filter (e.g. "high risk, gig workers, this month") |
| 21 | Decision audit log | Per-applicant timeline of every officer action and AI explanation generated, in chronological order |

## 3. Org Admin Features

| # | Feature | Description |
|---|---|---|
| 22 | Organization onboarding | Create org account, set org type (NBFC/bank) |
| 23 | Officer invitation & management | Invite/remove officers under the org, reassign roles |
| 24 | Portfolio analytics dashboard | Score distribution, approval/rejection rates, risk trend over time, charts by employment type |
| 25 | Org-level model performance view | Aggregate stats on how scores correlate with officer decisions — useful as a "is our model agreeing with humans" sanity check (descriptive only, not a feedback-training loop in MVP) |
| 26 | Export reports | Download portfolio analytics as CSV/PDF for offline reporting |

## 4. Cross-Cutting / Platform Features

| # | Feature | Description |
|---|---|---|
| 27 | Role-based auth | JWT-based, three roles (applicant/officer/admin), org-scoped access control |
| 28 | Multi-tenancy isolation | Every officer/admin query strictly filtered by `org_id` |
| 29 | Background job pipeline | Celery-driven async parsing, feature extraction, scoring, embedding generation |
| 30 | Model versioning | Every `ScoreResult` tagged with `model_version` to track scoring changes over time |
| 31 | Audit trail | Officer actions and AI explanations timestamped and stored, never ephemeral |
| 32 | Rate limiting on AI endpoints | Prevent runaway Claude API usage from chat abuse or retry loops |
| 33 | Health check & monitoring endpoints | `/health`, `/ready` endpoints for uptime checks; basic structured logging across services |
| 34 | Seed/demo data mode | One-command script to populate the DB with realistic fake applicants, scores, and chat history for demos |
| 35 | Email Verification | Verify email before account activation with expiring tokens and resend support. |
| 36 | Forgot Password & Recovery | Secure OTP/reset-link flow with session invalidation after reset. |
| 37 | Officer Invitation Lifecycle | Invite, resend, revoke, expire, and accept officer invitations with audit history. |
| 38 | File Validation Engine | Enforce type/size checks, duplicate detection, and malware scan hooks. |
| 39 | Parsing Retry Manager | Automatic retries with exponential backoff plus manual retry support. |
| 40 | Pagination & Advanced Search | Standardized paging, sorting, filtering, and saved search views. |
| 41 | Persistent Notification Center | Read/unread notifications with history and optional email delivery. |
| 42 | Soft Delete & Data Retention | Recoverable deletes, archival policies, and retention windows. |
| 43 | Model Lifecycle Management | Track model/dataset versions, controlled rollout, rollback, and reproducibility. |
| 44 | Backup & Disaster Recovery | Automated backups, recovery objectives, and restoration procedures. |
| 45 | Security Audit Logging | Immutable logging of authentication, uploads, scoring, AI, and officer actions. |

---

## 5. Advanced Security & Operations

| # | Feature | Description |
|---|---|---|
| 35 | Email Verification | Verify email before account activation with expiring tokens and resend support. |
| 36 | Forgot Password & Recovery | Secure OTP/reset-link flow with session invalidation after reset. |
| 37 | Officer Invitation Lifecycle | Invite, resend, revoke, expire, and accept officer invitations with audit history. |
| 38 | File Validation Engine | Enforce type/size checks, duplicate detection, and malware scan hooks. |
| 39 | Parsing Retry Manager | Automatic retries with exponential backoff plus manual retry support. |
| 40 | Pagination & Advanced Search | Standardized paging, sorting, filtering, and saved search views. |
| 41 | Persistent Notification Center | Read/unread notifications with history and optional email delivery. |
| 42 | Soft Delete & Data Retention | Recoverable deletes, archival policies, and retention windows. |
| 43 | Model Lifecycle Management | Track model/dataset versions, controlled rollout, rollback, and reproducibility. |
| 44 | Backup & Disaster Recovery | Automated backups, recovery objectives, and restoration procedures. |
| 45 | Security Audit Logging | Immutable logging of authentication, uploads, scoring, AI, and officer actions. |

---

## 6. Feature Priority Matrix

### Must-have (Phases 1–4) — the project doesn't work without these
1, 2, 3, 4, 5, 6, 9, 13, 14, 15, 16, 17, 27, 28, 29, 30, 35, 36, 38, 40

### Should-have (Phase 5) — strengthens the SaaS story
7, 8, 18, 19, 20, 22, 23, 24, 34, 37, 39, 41, 45

### Nice-to-have / stretch (Phase 6, only if time allows)
10, 11, 12, 21, 25, 26, 31, 32, 33, 42, 43, 44

---

## 7. Notes on the additions beyond the original 22

- **Score simulator (#10)** is a strong interview talking point — it demonstrates you understand the model is a function you can re-query, not a black box, and it's a natural extension of the SHAP work you're already doing.
- **Side-by-side comparison (#19)** and **saved filters (#20)** are cheap UI additions once the queue exists, and they make the officer portal feel like a real product rather than a CRUD demo.
- **Org-level model performance view (#25)** is deliberately scoped as *descriptive only* — showing whether officer decisions agree with model scores — not a live retraining feedback loop. A real feedback loop is a meaningfully harder MLOps problem and is explicitly out of scope per SPEC.md's non-goals; don't let this feature creep into "the model retrains itself."
- **Rate limiting (#32)** and **health checks (#33)** are small but worth having on the list — they're the kind of detail that signals production-mindedness if an interviewer reads your README closely.
