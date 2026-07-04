from typing import List
from fastapi import UploadFile
import uuid

from app.schemas.document import FinancialRecordResponse
from app.worker.tasks import parse_document
from app.models.document import FinancialRecord
from app.core.uow import UnitOfWork
from app.core.exceptions import NotFoundException
from fastapi_pagination.ext.sqlalchemy import paginate

class DocumentService:
    @staticmethod
    async def upload_document(uow: UnitOfWork, applicant_id: uuid.UUID, file: UploadFile) -> FinancialRecord:
        # Verify applicant exists
        applicant = await uow.applicants.get(uow.db, applicant_id)
        if not applicant:
            raise NotFoundException("Applicant not found")
            
        # Real impl would upload to Supabase Storage
        storage_path = f"applicants/{applicant_id}/{uuid.uuid4()}_{file.filename}"
        
        # Read a small chunk to get size (mocking upload)
        file_size = 1000 # placeholder
        
        record = await uow.documents.create(uow.db, {
            "applicant_id": applicant_id,
            "filename": file.filename,
            "file_type": file.content_type or "application/octet-stream",
            "storage_path": storage_path,
            "file_size": file_size
        })
        
        # Trigger background Celery task
        parse_document.delay(str(record.id))
        
        return record
        
    @staticmethod
    async def get_documents(uow: UnitOfWork, applicant_id: uuid.UUID):
        query = uow.documents.get_query_by_applicant(applicant_id)
        return await paginate(uow.db, query)
        
    @staticmethod
    async def get_document(uow: UnitOfWork, record_id: uuid.UUID) -> FinancialRecord:
        record = await uow.documents.get(uow.db, record_id)
        if not record:
            raise NotFoundException("Document not found")
        return record
        
    @staticmethod
    async def delete_document(uow: UnitOfWork, record_id: uuid.UUID):
        record = await uow.documents.get(uow.db, record_id)
        if not record:
            raise NotFoundException("Document not found")
            
        # In real impl, delete from Supabase storage first
        
        await uow.documents.delete(uow.db, record_id)
        return {"message": "Document deleted"}

