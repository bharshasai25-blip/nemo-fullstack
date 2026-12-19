from fastapi import APIRouter, Depends
from app.api.dependencies import current_user
from app.schemas.profile import ProfileUpsert
from app.orchestrators.onboarding_orchestrator import OnboardingOrchestrator
router = APIRouter(prefix="/api/profile", tags=["profile"])
workflow = OnboardingOrchestrator()
@router.get("")
def get_profile(user=Depends(current_user)): return workflow.get_profile(user["id"])
@router.put("")
def save_profile(payload: ProfileUpsert, user=Depends(current_user)):
    return workflow.save_profile(user["id"], payload.model_dump(mode="json"))
