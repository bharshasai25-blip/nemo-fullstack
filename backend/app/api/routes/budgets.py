from fastapi import APIRouter, Depends
from app.api.dependencies import current_user
from app.schemas.budget import BudgetUpsert
from app.services.budget_service import BudgetService
router = APIRouter(prefix="/api/budgets", tags=["budgets"])
service = BudgetService()
@router.get("")
def list_budgets(user=Depends(current_user)): return service.list_budgets(user["id"])
@router.post("")
def save_budget(payload: BudgetUpsert, user=Depends(current_user)):
    return service.save_budget(user["id"], payload.model_dump(mode="json"))
