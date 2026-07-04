# Supabase Setup Tutorial — CreditSight+ Backend

Full walkthrough for provisioning Postgres + pgvector + Storage on Supabase and wiring it into
the FastAPI/SQLAlchemy-async/Alembic/Celery stack described in the spec.

---

## 1. Create the project

1. Go to `https://supabase.com/dashboard` → **New Project**.
2. Choose an org, name it `creditsight-plus`, pick a strong DB password (save it — you'll need it
   for the connection string), pick the region closest to your users/Render/Railway deployment
   (latency between app host and DB matters a lot).
3. Wait ~2 min for provisioning.

## 2. Enable required extensions

Dashboard → **Database → Extensions**, enable:
- `vector` (pgvector — required for `DocumentChunk.embedding`)
- `pgcrypto` or `uuid-ossp` (for `gen_random_uuid()` / `uuid_generate_v4()` — `pgcrypto`'s
  `gen_random_uuid()` is built into Postgres 13+ on Supabase already, but enabling `pgcrypto`
  explicitly is harmless and sometimes needed for other crypto helpers)

Or via SQL editor:
```sql
create extension if not exists vector;
create extension if not exists pgcrypto;
```

## 3. Get your connection strings

Dashboard → **Project Settings → Database**. Supabase gives you several connection modes — this
matters a lot for an async FastAPI app:

| Mode | Port | Use for |
|---|---|---|
| **Direct connection** | 5432 | Alembic migrations, local dev, one-off scripts |
| **Transaction pooler (Supavisor)** | 6543 | Your FastAPI app's runtime connections (async, short-lived) |
| **Session pooler** | 5432 (pooled) | Long-lived sessions / tools that need session-level features (rarely needed here) |

**Why this matters:** FastAPI + asyncpg opens many short-lived connections under load. Postgres
itself has a hard connection cap. Always point your **application runtime** at the **Transaction
pooler (6543)**, and point **Alembic** at the **Direct connection (5432)** because pooled
transaction-mode connections don't support session-level features like `SET` and prepared
statement caching that some migration tooling relies on.

Copy both URIs. They look like:
```
# Direct (Alembic / migrations)
postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres

# Pooled (app runtime, transaction mode)
postgresql://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres
```

## 4. Environment variables

```bash
# .env
DATABASE_URL=postgresql+asyncpg://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres
DATABASE_URL_SYNC=postgresql+psycopg2://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres  # for Alembic
SUPABASE_URL=https://[PROJECT-REF].supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...        # server-side only, never expose to frontend
SUPABASE_ANON_KEY=eyJ...                # only if frontend talks to Supabase directly for anything
SUPABASE_STORAGE_BUCKET=financial-documents
```
Note the `+asyncpg` and `+psycopg2` driver suffixes — SQLAlchemy needs these to pick the right
driver. Install both:
```bash
pip install "sqlalchemy[asyncio]" asyncpg psycopg2-binary alembic
```

## 5. SQLAlchemy async engine setup

```python
# app/db/session.py
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from app.core.config import settings

engine = create_async_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,     # detects stale pooled connections
    pool_size=10,
    max_overflow=5,
    # NullPool is often recommended when Supavisor already pools for you;
    # if you see connection churn issues, switch to NullPool instead of QueuePool.
)

AsyncSessionLocal = async_sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False, autoflush=False
)

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session
```

Important Supavisor gotcha: in **transaction mode (6543)**, prepared statements are not safely
reusable across pooled connections. If you use asyncpg's statement cache and hit errors like
`prepared statement "..." does not exist`, disable statement caching:
```python
engine = create_async_engine(
    settings.DATABASE_URL,
    connect_args={"statement_cache_size": 0},  # asyncpg-specific, needed behind Supavisor
)
```

## 6. Alembic setup (migrations always via the direct 5432 connection)

```bash
alembic init app/db/migrations
```

`alembic.ini` — leave `sqlalchemy.url` blank and set it dynamically in `env.py`:

```python
# app/db/migrations/env.py
import os
from app.db.base import Base
from app.models import *  # noqa — import all models so autogenerate sees them

config.set_main_option("sqlalchemy.url", os.environ["DATABASE_URL_SYNC"])
target_metadata = Base.metadata
```

Workflow:
```bash
alembic revision --autogenerate -m "init schema"
alembic upgrade head
```

## 7. pgvector column example

```python
from pgvector.sqlalchemy import Vector

class DocumentChunk(Base):
    __tablename__ = "document_chunks"
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    financial_record_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("financial_records.id"))
    chunk_text: Mapped[str] = mapped_column(Text)
    embedding: Mapped[list[float]] = mapped_column(Vector(1536))
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())
```
```bash
pip install pgvector
```
Create an ANN index after your table has data (or plan it in a migration):
```sql
create index on document_chunks using ivfflat (embedding vector_cosine_ops) with (lists = 100);
```
`lists` should scale with row count (`rows / 1000` is a common starting heuristic). Rebuild/re-tune
once you have real data volume.

## 8. Row Level Security (RLS) — decide your isolation strategy

You have two valid architectures; pick one deliberately:

**Option A — App-layer isolation (recommended for this backend).**
Your FastAPI service always talks to Postgres through the `service_role`/direct connection, and
every repository method filters by `org_id` / `user_id` in the `WHERE` clause. RLS stays **off**
(or is a defense-in-depth backstop only). This is simpler and matches the "Repository Pattern"
requirement in the spec, since tenant isolation logic lives in one auditable layer.

**Option B — Database-layer isolation (RLS enforced).**
If you ever let the frontend query Supabase directly (via `supabase-js` + the `anon` key,
bypassing FastAPI for some reads), you need RLS policies per table, keyed off `auth.uid()`
(Supabase Auth) or a custom JWT claim. Since this spec uses your **own** JWT auth system (not
Supabase Auth), RLS via `auth.uid()` won't apply directly — you'd need to pass your own user
context via `set_config('request.jwt.claims', ...)` per request, which adds real complexity.

**Recommendation:** go with Option A. Keep RLS off, enforce isolation in `repositories/`, and
cover it with tests that assert cross-org/cross-user queries return nothing. Revisit RLS only if
you add direct-from-browser Supabase access later.

## 9. Supabase Storage (for uploaded financial documents)

1. Dashboard → **Storage → New bucket** → name it `financial-documents`, set **Private** (not
   public — these are sensitive financial docs).
2. Server-side upload (FastAPI, using the `service_role` key so it bypasses bucket policies):

```python
from supabase import create_client

supabase = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)

def upload_document(file_bytes: bytes, path: str, content_type: str) -> str:
    supabase.storage.from_("financial-documents").upload(
        path, file_bytes, {"content-type": content_type}
    )
    # Private bucket -> generate a short-lived signed URL when the app needs to read it back
    signed = supabase.storage.from_("financial-documents").create_signed_url(path, 3600)
    return signed["signedURL"]
```
```bash
pip install supabase
```
Store the storage **path** (not a permanent URL) in `FinancialRecord.file_url`, and generate
signed URLs on-demand — permanent public URLs on a private bucket won't work, and signed URLs
expire, which is what you want for sensitive documents.

## 10. Connection limits & Celery workers

Celery workers are separate processes and each opens their own DB connections. Two safe patterns:
- Point Celery workers at the **pooled (6543)** connection too, with a small `pool_size` per
  worker (e.g. 2–3), since you'll likely run several worker processes/replicas.
- Watch Supabase's plan-level max connections (Dashboard → **Database → Connection info** shows
  current usage). Free/small tiers cap out fast once you add API pool + Celery pool + Alembic +
  any dashboard SQL editor sessions.

## 11. Local dev vs. production

- Local dev: you can run a local Postgres in Docker with the `pgvector/pgvector` image instead of
  hitting Supabase for every iteration, then point `DATABASE_URL` at `localhost` in `.env.local`.
  Keep the schema identical (same Alembic migrations run against both).
- Production: use the pooled URL, enable **Point-in-Time Recovery** (Dashboard → Database →
  Backups) once you have real user data, and turn on **SSL enforcement** (Supabase enforces
  TLS by default on the connection string already — keep `sslmode=require` if you construct URLs
  manually).

## 12. Quick verification checklist

```bash
# 1. Can Alembic reach the DB directly?
alembic current

# 2. Can the async app reach the pooled connection?
python -c "
import asyncio
from app.db.session import engine
async def check():
    async with engine.connect() as conn:
        result = await conn.exec_driver_sql('select version();')
        print(result.scalar())
asyncio.run(check())
"

# 3. Is pgvector active?
# In Supabase SQL editor:
select * from pg_extension where extname = 'vector';
```

---

This covers DB + Storage. Auth (Supabase Auth vs. your own JWT system) is intentionally **not**
covered here — per the spec, CreditSight+ implements its own JWT access/refresh + RBAC layer
rather than Supabase Auth, so Supabase is used purely as **Postgres + pgvector + Storage**, not
as the identity provider.
