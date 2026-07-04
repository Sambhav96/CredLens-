# CreditSight+ — Project Specification

**Version:** 1.0
**Type:** Full-stack SaaS with ML + AI dual-layer intelligence
**Author:** Sambhav
**Status:** Foundation / Pre-build

---

## 1. Problem Statement

Gig workers, informal-sector earners, and small merchants in India are largely invisible
to traditional credit scoring. Banks and NBFCs rely on formal credit history (CIBIL, bank
statements) that this population often doesn't have, despite having real, predictable
income. This locks out a large population from formal credit.

**CreditSight+** builds an alternative credit-scoring engine using non-traditional signals
(UPI transaction patterns, gig-platform earnings, utility payment history), and pairs the
score with an AI layer that makes the result explainable and actionable — both for the
loan officer deciding on the application, and for the applicant trying to understand and
improve their standing.

---

## 2. Goals & Non-Goals

### Goals
- Produce a credit score (0–900) + risk tier from alternative financial signals
- Make every score explainable via SHAP feature attribution
- Let loan officers interrogate a specific applicant's data via natural-language chat (RAG)
- Let applicants understand their score and get actionable improvement guidance
- Multi-tenant SaaS: organizations (banks/NBFCs) onboard their own officers
- Ship as a credible, demoable portfolio project with defensible ML methodology

### Non-Goals (out of scope for this build)
- Real bank/UPI API integration (use uploaded CSV/PDF statements instead)
- Real money disbursement or loan servicing
- Regulatory compliance certification (this is a portfolio project, not a licensed product)
- Mobile native apps (web-responsive only)
- Multi-language support (English only for v1)

> **Full feature inventory:** see `FEATURES.md` for the complete, prioritized list of
> applicant, officer, admin, platform, and advanced operational features (45 total) with a must-have /
> should-have / stretch breakdown mapped to the phased roadmap in Section 11.

---

## 3. User Personas

| Persona | Role | Primary Need |
|---|---|---|
| **Applicant** | Gig worker / informal earner | Understand and improve their credit standing |
| **Loan Officer** | Employee at NBFC/bank (org member) | Quickly assess applicant risk with reasoning, not just a number |
| **Org Admin** | NBFC/bank admin | Manage officers, view portfolio-level risk analytics |

---

## 4. Core User Flows

### 4.1 Applicant Flow
1. Sign up, select employment type (gig / informal / small merchant)
2. Upload financial records (UPI statement CSV, utility bill PDFs, gig platform earnings export)
3. System parses + extracts features asynchronously (Celery job)
4. Score generated → applicant sees score, risk tier, and a plain-language breakdown
5. Applicant can chat with AI assistant about their score ("why is it low", "how do I improve")

### 4.2 Loan Officer Flow
1. Officer logs into org-scoped dashboard
2. Sees queue of applicants with score + risk tier, sortable/filterable
3. Opens an applicant → sees SHAP-based feature breakdown + AI-generated risk narrative
4. Asks AI follow-up questions grounded in that applicant's actual uploaded data (RAG)
5. Records a decision (approve/reject/flag) with notes

### 4.3 Org Admin Flow
1. Creates org account, invites officers
2. Views portfolio-level analytics (score distribution, approval rates, risk trends)

---

## 5. System Architecture

```
Next.js 15 Frontend (Applicant Portal + Officer Portal)
            │
            ▼
     FastAPI Backend
   ┌─────────┬─────────┬──────────┐
   │  Auth   │ Scoring │ AI       │
   │  & Org  │ Service │ Copilot  │
   └─────────┴────┬────┴────┬─────┘
                   │         │
            Celery Worker Queue
                   │
     ┌─────────────┼──────────────┐
     ▼              ▼              ▼
PostgreSQL      Redis          pgvector
(Supabase)   (cache/broker)  (embeddings/RAG)
```

**Backend:** FastAPI, async (asyncpg), Celery + Redis for background jobs
**Frontend:** Next.js 15, Framer Motion, shadcn/ui, dark glassmorphism theme
**Database:** PostgreSQL via Supabase, with pgvector extension enabled
**ML:** XGBoost (scikit-learn pipeline), SHAP for explainability
**AI:** Claude API for narrative generation and RAG-grounded chat

---

## 6. Data Model

```sql
-- Organizations & Users
Organization (
  id UUID PK,
  name TEXT,
  type TEXT, -- 'nbfc' | 'bank'
  created_at TIMESTAMP
)

User (
  id UUID PK,
  email TEXT UNIQUE,
  password_hash TEXT,
  role TEXT, -- 'applicant' | 'officer' | 'admin'
  org_id UUID FK -> Organization (nullable for applicants),
  created_at TIMESTAMP
)

-- Applicant domain
Applicant (
  id UUID PK,
  user_id UUID FK -> User,
  full_name TEXT,
  dob DATE,
  employment_type TEXT, -- 'gig' | 'informal' | 'small_merchant'
  created_at TIMESTAMP
)

FinancialRecord (
  id UUID PK,
  applicant_id UUID FK -> Applicant,
  source_type TEXT, -- 'upi' | 'utility' | 'gig_platform'
  file_url TEXT,
  parsed_json JSONB,
  period_start DATE,
  period_end DATE,
  uploaded_at TIMESTAMP
)

-- Scoring
ScoreResult (
  id UUID PK,
  applicant_id UUID FK -> Applicant,
  score INT, -- 0-900
  risk_tier TEXT, -- 'low' | 'medium' | 'high'
  model_version TEXT,
  feature_breakdown JSONB, -- SHAP values per feature
  generated_at TIMESTAMP
)

AIExplanation (
  id UUID PK,
  score_result_id UUID FK -> ScoreResult,
  audience TEXT, -- 'applicant' | 'officer'
  narrative_text TEXT,
  generated_at TIMESTAMP
)

-- RAG chat
DocumentChunk (
  id UUID PK,
  financial_record_id UUID FK -> FinancialRecord,
  chunk_text TEXT,
  embedding VECTOR(1536),
  created_at TIMESTAMP
)

ChatSession (
  id UUID PK,
  user_id UUID FK -> User,
  applicant_id UUID FK -> Applicant,
  created_at TIMESTAMP
)

ChatMessage (
  id UUID PK,
  session_id UUID FK -> ChatSession,
  role TEXT, -- 'user' | 'assistant'
  content TEXT,
  citations JSONB,
  created_at TIMESTAMP
)

-- Officer actions
OfficerAction (
  id UUID PK,
  officer_id UUID FK -> User,
  applicant_id UUID FK -> Applicant,
  action TEXT, -- 'approve' | 'reject' | 'flag'
  notes TEXT,
  created_at TIMESTAMP
)
```

---

## 7. ML Layer Design

### 7.1 Feature Engineering
From parsed financial records, compute:
- **Income consistency score** — coefficient of variation of monthly income
- **Cash-flow volatility** — std deviation of net cash flow over trailing 3/6 months
- **Expense-to-income ratio** — average monthly expense / average monthly income
- **Utility payment punctuality** — % of bills paid on/before due date
- **Gig earnings trend** — slope of earnings over trailing 3/6 months (linear regression coefficient)
- **Account activity age proxy** — span of earliest to latest transaction record

### 7.2 Model
- **Algorithm:** XGBoost (regression for raw score, or classification for risk tier — start with regression, threshold into tiers)
- **Target range:** 0–900 (mirrors familiar CIBIL-like scale for interpretability)
- **Training data:**
  - Public baseline: Lending Club, UCI German Credit, Kaggle credit-risk datasets — for general default-risk patterns
  - Synthetic augmentation: generated profiles matching Indian gig-economy income distributions, seasonal volatility patterns, and informal-sector cash flow characteristics
  - Blend ratio and validation strategy to be tuned once both data sources are in hand
- **Validation:** train/test split + k-fold cross-validation, track AUC-ROC (if classification) or RMSE (if regression) plus calibration checks

### 7.3 Explainability
- SHAP values computed per prediction, stored in `ScoreResult.feature_breakdown`
- This JSON is the **direct input** to the AI layer's narrative generation — not a separate analysis

---

## 8. AI Layer Design

### 8.1 Narrative Generation (officer-facing)
- **Input:** SHAP feature breakdown (structured) + applicant employment_type/context
- **Prompt constraint:** the model must ground every claim in a feature from the SHAP data — no freeform risk commentary not traceable to a feature
- **Output:** 3-5 sentence risk narrative an officer can read in seconds

### 8.2 Narrative Generation (applicant-facing)
- Same SHAP input, different prompt: plain-language, encouraging tone, action-oriented
- Avoids jargon (no "coefficient of variation" — translates to "your income changes a lot month to month")

### 8.3 RAG Chat
- Applicant documents chunked and embedded (pgvector) at upload time (Celery job)
- Chat queries retrieve top-k relevant chunks for that specific applicant only (strict tenant/applicant isolation in the retrieval filter)
- Officer chat is scoped to the applicant they currently have open — cannot query across applicants in one session (prevents data leakage between cases)
- Every assistant response includes citations back to source document chunks

### 8.4 Guardrails
- AI layer never invents a score or feature value — it only narrates what the ML layer + retrieval already produced
- Explicit system prompt instruction: if asked something not answerable from the SHAP data or retrieved chunks, say so rather than guessing

---

## 9. API Surface (high-level)

```
POST   /auth/signup
POST   /auth/login
POST   /orgs                          (admin)
POST   /orgs/{id}/invite-officer      (admin)

POST   /applicants                    (create profile)
POST   /applicants/{id}/records       (upload financial record)
GET    /applicants/{id}/score         (latest score result)
POST   /applicants/{id}/score/refresh (trigger re-scoring)

GET    /officer/queue                 (list applicants for org)
GET    /officer/applicants/{id}       (full applicant detail + score + narrative)
POST   /officer/applicants/{id}/action (approve/reject/flag)

POST   /chat/sessions
POST   /chat/sessions/{id}/messages
GET    /chat/sessions/{id}/messages

GET    /admin/analytics               (portfolio-level stats)
```

---

## 10. Tech Stack Summary

| Layer | Choice |
|---|---|
| Frontend | Next.js 15, Tailwind, shadcn/ui, Framer Motion |
| Backend | FastAPI, asyncpg, Pydantic v2 |
| Background jobs | Celery + Redis |
| Database | PostgreSQL (Supabase) + pgvector |
| ML | scikit-learn, XGBoost, SHAP |
| AI | Claude API (Anthropic) |
| Auth | JWT, role-based access control |
| Deployment (target) | Backend on Render/Railway, frontend on Vercel, DB on Supabase |

---

## 11. Phased Roadmap

| Phase | Weeks | Deliverables |
|---|---|---|
| 1. Foundation | 1–2 | Auth, org/role system, DB schema migration, FastAPI + Next.js scaffolds |
| 2. Data + ML core | 3–5 | Dataset sourcing, synthetic data generator, feature engineering, trained XGBoost model, SHAP integration, model evaluation report |
| 3. Scoring pipeline | 6–7 | File upload, async parsing, feature extraction, scoring job, applicant portal v1 |
| 4. AI copilot layer | 8–9 | Embedding pipeline, RAG chat, SHAP-grounded narrative generation, guardrail testing |
| 5. Officer portal + polish | 10–11 | Officer queue, decision flow, analytics dashboard, UI polish pass |
| 6. Audit + demo prep | 12 | Full bug audit, seeded demo data, README, architecture diagrams, pitch deck |

---

## 12. Success Criteria (for demo/portfolio purposes)

- Model achieves reasonable, defensible performance metrics on held-out test data (documented, not cherry-picked)
- Every score on the demo is explainable end-to-end: number → SHAP → narrative → chat citation
- Dual portal clearly demonstrates multi-tenant SaaS architecture (org isolation, role-based access)
- Can walk an interviewer through the full pipeline in under 5 minutes using a seeded demo applicant

---

## 13. Open Questions / Decisions Needed Before Build

- [ ] Exact blend ratio of public vs synthetic training data
- [ ] Whether risk tiers are derived via fixed thresholds or a separate classification head
- [ ] File parsing strategy for UPI statement PDFs (OCR vs structured CSV-only for v1)
- [ ] Embedding model choice for RAG (OpenAI-compatible vs other)
- [ ] Whether org admin analytics ships in MVP or gets deferred to a stretch phase
