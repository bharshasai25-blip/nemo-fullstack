from fastapi import APIRouter, Depends, HTTPException, status
from app.api.dependencies import current_user
from app.schemas.transaction import TransactionCreate
from app.orchestrators.transaction_orchestrator import TransactionOrchestrator
router = APIRouter(prefix="/api/transactions", tags=["transactions"])
workflow = TransactionOrchestrator()
@router.get("")
def list_transactions(user=Depends(current_user)): return workflow.list(user["id"])
@router.post("", status_code=status.HTTP_201_CREATED)
def create_transaction(payload: TransactionCreate, user=Depends(current_user)):
    try: return workflow.create(user["id"], payload.model_dump(mode="json"))
    except ValueError as exc: raise HTTPException(400, str(exc))
@router.delete("/{transaction_id}")
def delete_transaction(transaction_id: str, user=Depends(current_user)):
    if not workflow.delete(user["id"], transaction_id): raise HTTPException(404, "Transaction not found")
    return {"deleted": True}
