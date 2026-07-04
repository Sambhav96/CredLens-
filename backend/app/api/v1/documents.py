from fastapi import APIRouter, Depends, UploadFile, File, Form, status
from typing import Any, List
import uuid

from app.schemas.document import FinancialRecordResponse
from fastapi_pagination import Page
from app.services.document_service import DocumentService
from app.api.dependencies.auth import get_current_user
from app.api.dependencies.uow import get_uow
from app.core.uow import UnitOfWork
from app.core.exceptions import BadRequestException, ForbiddenException
from app.models.user import User

router = APIRouter()

@router.post("", response_model=FinancialRecordResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    applicant_id: uuid.UUID,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Upload a document for processing."""
    if current_user.role.value not in ["admin", "officer"] and current_user.id != applicant_id:
        raise ForbiddenException("Not authorized to access this applicant's resources")
        
    # Ensure file type is valid
    allowed_types = ["application/pdf", "text/csv", "image/jpeg", "image/png"]
    if file.content_type not in allowed_types:
        raise BadRequestException("Invalid file type")
        
    MAX_SIZE = 5 * 1024 * 1024 # 5MB limit
    if file.size and file.size > MAX_SIZE:
        raise BadRequestException("File size exceeds 5MB limit")
        
    # Read a few bytes to verify magic numbers
    header = await file.read(2048)
    await file.seek(0)
    
    if file.content_type == "application/pdf" and not header.startswith(b'%PDF-'):
        raise BadRequestException("Invalid PDF file signature")
    elif file.content_type == "image/jpeg" and not header.startswith(b'\xff\xd8\xff'):
        raise BadRequestException("Invalid JPEG file signature")
    elif file.content_type == "image/png" and not header.startswith(b'\x89PNG\r\n\x1a\n'):
        raise BadRequestException("Invalid PNG file signature")
    elif file.content_type == "text/csv":
        # Check for CSV Injection (Formula Injection)
        text_preview = header.decode('utf-8', errors='ignore')
        if any(text_preview.startswith(c) or f"\n{c}" in text_preview for c in ['=', '+', '-', '@']):
            raise BadRequestException("CSV Injection detected: Formula characters are not allowed at the beginning of cells.")
            
    async with uow:
        result = await DocumentService.upload_document(uow, applicant_id, file)
        await uow.commit()
        return result

@router.get("", response_model=Page[FinancialRecordResponse])
async def list_documents(
    applicant_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """List documents for an applicant."""
    if current_user.role.value not in ["admin", "officer"] and current_user.id != applicant_id:
        raise ForbiddenException("Not authorized to access this applicant's resources")
    return await DocumentService.get_documents(uow, applicant_id)

@router.get("/{id}", response_model=FinancialRecordResponse)
async def get_document(
    id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Get document details."""
    async with uow:
        record = await DocumentService.get_document(uow, id)
        if current_user.role.value not in ["admin", "officer"] and current_user.id != record.applicant_id:
            raise ForbiddenException("Not authorized to access this document")
        return record

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(
    id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
):
    """Delete a document."""
    async with uow:
        record = await DocumentService.get_document(uow, id)
        if current_user.role.value not in ["admin", "officer"] and current_user.id != record.applicant_id:
            raise ForbiddenException("Not authorized to delete this document")
        await DocumentService.delete_document(uow, id)
        await uow.commit()
