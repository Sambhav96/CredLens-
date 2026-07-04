from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base

from app.core.config import settings

engine = create_async_engine(
    settings.SQLALCHEMY_DATABASE_URI,
    echo=False,
    future=True,
    # Pool tuning for production:
    # pool_size=20 → 20 persistent connections per worker
    # max_overflow=30 → 30 extra on burst → 50 max per worker
    # With 2 workers: ~100 total, safely under PG max_connections=200
    pool_size=20,
    max_overflow=30,
    pool_timeout=30,        # Wait up to 30s for a connection before raising
    pool_recycle=1800,      # Recycle connections after 30min to avoid stale
    pool_pre_ping=True,     # Validate connection before use (handles DB restarts)
)

AsyncSessionLocal = async_sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False, autoflush=False
)

Base = declarative_base()

from sqlalchemy import event
from sqlalchemy.orm import ORMExecuteState, with_loader_criteria, Session
from app.models.base import IsDeletedMixin

@event.listens_for(Session, "do_orm_execute")
def _add_soft_delete_criteria(execute_state: ORMExecuteState):
    if execute_state.session.info.get("bypass_soft_delete"):
        return

    execute_state.statement = execute_state.statement.options(
        with_loader_criteria(
            IsDeletedMixin,
            lambda cls: cls.is_deleted.is_(False),
            include_aliases=True
        )
    )

async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()
