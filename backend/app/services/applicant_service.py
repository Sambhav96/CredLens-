from app.core.exceptions import NotFoundException
import uuid

from app.schemas.applicant import ApplicantProfileCreate, ApplicantProfileUpdate, ApplicantProfileResponse
from app.models.applicant import ApplicantProfile
from app.core.uow import UnitOfWork

class ApplicantService:
    @staticmethod
    def calculate_completeness(profile: ApplicantProfile) -> int:
        fields = ["full_name", "dob", "phone", "address", "employment_type", "monthly_income", "occupation"]
        filled = sum(1 for field in fields if getattr(profile, field) is not None)
        return int((filled / len(fields)) * 100)

    @classmethod
    async def get_or_create_profile(cls, uow: UnitOfWork, user_id: uuid.UUID) -> dict:
        profile = await uow.applicants.get_by_user_id(uow.db, user_id)
        if not profile:
            profile = await uow.applicants.create(uow.db, {"user_id": user_id})
            
        data = profile.__dict__.copy()
        data["completeness_score"] = cls.calculate_completeness(profile)
        return data
        
    @classmethod
    async def update_profile(cls, uow: UnitOfWork, user_id: uuid.UUID, data_in: ApplicantProfileUpdate) -> dict:
        profile = await uow.applicants.get_by_user_id(uow.db, user_id)
        if not profile:
            profile = await uow.applicants.create(uow.db, {"user_id": user_id})
            
        update_data = data_in.model_dump(exclude_unset=True)
        updated_profile = await uow.applicants.update(uow.db, profile, update_data)
        
        data = updated_profile.__dict__.copy()
        data["completeness_score"] = cls.calculate_completeness(updated_profile)
        return data

    @classmethod
    async def soft_delete_profile(cls, uow: UnitOfWork, user_id: uuid.UUID):
        profile = await uow.applicants.get_by_user_id(uow.db, user_id)
        if not profile:
            raise NotFoundException("Profile not found")
            
        await uow.applicants.update(uow.db, profile, {"is_deleted": True})
        return {"message": "Profile deleted successfully"}

