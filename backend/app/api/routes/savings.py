from fastapi import APIRouter, Depends
from app.api.dependencies import current_user
from app.schemas.savings import GoalCreate
from app.services.savings_service import SavingsService
router = APIRouter(prefix="/api/goals", tags=["savings goals"])
service = SavingsService()
@router.get("")
def list_goals(user=Depends(current_user)): return service.list_goals(user["id"])
@router.post("")
def create_goal(payload: GoalCreate, user=Depends(current_user)):
    return service.create_goal(user["id"], payload.model_dump(mode="json"))
