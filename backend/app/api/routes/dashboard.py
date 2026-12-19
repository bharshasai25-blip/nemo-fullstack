from fastapi import APIRouter, Depends
from app.api.dependencies import current_user
from app.orchestrators.financial_orchestrator import FinancialOrchestrator
router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])
workflow = FinancialOrchestrator()
@router.get("")
def get_dashboard(user=Depends(current_user)): return workflow.dashboard(user["id"])
