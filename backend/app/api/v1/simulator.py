from fastapi import APIRouter, Depends
from typing import Any

from app.api.dependencies.auth import get_current_user
from app.api.dependencies.uow import get_uow
from app.core.uow import UnitOfWork
from app.models.user import User
from app.schemas.simulator import SimulationRequest, SimulationResponse
from app.services.simulator_service import SimulatorService

router = APIRouter()

@router.post("/run", response_model=SimulationResponse)
async def run_simulation(
    req: SimulationRequest,
    current_user: User = Depends(get_current_user),
    uow: UnitOfWork = Depends(get_uow)
) -> Any:
    """Run an applicant score simulation."""
    return await SimulatorService.run_simulation(uow, req)
