from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.repositories.base import BaseRepository
from app.models.document import FinancialRecord, DocumentChunk
import uuid

class FinancialRecordRepository(BaseRepository[FinancialRecord]):
    def __init__(self):
        super().__init__(FinancialRecord)
        
    async def create(self, db: AsyncSession, obj_in: dict) -> FinancialRecord:
        if "organization_id" not in obj_in and "applicant_id" in obj_in:
            from app.models.applicant import ApplicantProfile
            ap = await db.execute(select(ApplicantProfile).where(ApplicantProfile.id == obj_in["applicant_id"]))
            profile = ap.scalars().first()
            if profile:
                obj_in["organization_id"] = profile.organization_id
        return await super().create(db, obj_in)
        
    async def get_by_applicant(self, db: AsyncSession, applicant_id: uuid.UUID) -> List[FinancialRecord]:
        result = await db.execute(select(FinancialRecord).where(FinancialRecord.applicant_id == applicant_id))
        return list(result.scalars().all())

    def get_query_by_applicant(self, applicant_id: uuid.UUID):
        return select(FinancialRecord).where(FinancialRecord.applicant_id == applicant_id)

class DocumentChunkRepository(BaseRepository[DocumentChunk]):
    def __init__(self):
        super().__init__(DocumentChunk)

    async def create(self, db: AsyncSession, obj_in: dict) -> DocumentChunk:
        if "organization_id" not in obj_in and "document_id" in obj_in:
            fr = await db.execute(select(FinancialRecord).where(FinancialRecord.id == obj_in["document_id"]))
            record = fr.scalars().first()
            if record:
                obj_in["organization_id"] = record.organization_id
        return await super().create(db, obj_in)

    async def find_similar_chunks(
        self,
        db: AsyncSession,
        embedding: List[float],
        organization_id: uuid.UUID,  # REQUIRED: tenant isolation
        applicant_id: uuid.UUID,     # REQUIRED: applicant isolation
        limit: int = 5,
    ) -> List[DocumentChunk]:
        """
        P0 FIX: Always filter by organization_id and applicant_id before vector search.
        Without this filter, all organizations' document chunks are searched,
        causing both a tenant data leak and severe performance degradation at scale.
        """
        result = await db.execute(
            select(DocumentChunk)
            .join(FinancialRecord, DocumentChunk.document_id == FinancialRecord.id)
            .where(
                DocumentChunk.organization_id == organization_id,
                FinancialRecord.applicant_id == applicant_id
            )
            .order_by(DocumentChunk.embedding.cosine_distance(embedding))
            .limit(limit)
        )
        return list(result.scalars().all())

financial_record_repo = FinancialRecordRepository()
document_chunk_repo = DocumentChunkRepository()
