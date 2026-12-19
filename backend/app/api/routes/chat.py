import logging

from fastapi import APIRouter, Depends, HTTPException

from app.api.dependencies import current_user
from app.schemas.chat import ChatHistoryResponse, ChatRequest
from app.orchestrators.chat_orchestrator import ChatOrchestrator

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/chat", tags=["Nemo AI"])
workflow = ChatOrchestrator()


@router.post("")
def chat(payload: ChatRequest, user=Depends(current_user)):
    try:
        return workflow.send_message(user["id"], payload.message)
    except Exception as exc:
        logger.exception("Nemo chat failed for user_id=%s", user["id"])
        raise HTTPException(
            status_code=502,
            detail="Nemo AI service failed. Check backend logs.",
        ) from exc


@router.get("/history", response_model=ChatHistoryResponse)
def chat_history(user=Depends(current_user)):
    try:
        return {"messages": workflow.get_history(user["id"])}
    except Exception as exc:
        logger.exception("Nemo chat history load failed for user_id=%s", user["id"])
        raise HTTPException(
            status_code=500,
            detail="Could not load chat history. Check backend logs.",
        ) from exc
