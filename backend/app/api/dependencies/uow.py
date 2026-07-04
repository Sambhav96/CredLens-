from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import AsyncGenerator
from app.core.database import get_db
from app.core.uow import UnitOfWork

async def get_uow(db: AsyncSession = Depends(get_db)) -> AsyncGenerator[UnitOfWork, None]:
    uow = UnitOfWork(db)
    yield uow

async def get_admin_db() -> AsyncGenerator[AsyncSession, None]:
    from app.core.database import AsyncSessionLocal
    async with AsyncSessionLocal() as session:
        session.info["bypass_soft_delete"] = True
        try:
            yield session
        finally:
            await session.close()

async def get_admin_uow(db: AsyncSession = Depends(get_admin_db)) -> AsyncGenerator[UnitOfWork, None]:
    uow = UnitOfWork(db)
    yield uow
