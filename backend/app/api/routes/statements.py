import logging
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from app.api.dependencies import current_user
from app.orchestrators.statement_orchestrator import StatementOrchestrator
from app.schemas.statement import StatementImportRequest

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/statements", tags=["statements"])
workflow = StatementOrchestrator()


@router.post("/upload")
async def upload_statement(file: UploadFile = File(...), user=Depends(current_user)):
    try:
        content = await file.read()
        return await workflow.upload(user["id"], file.filename or "statement", file.content_type or "", content)
    except ValueError as exc:
        raise HTTPException(400, str(exc))
    except Exception as exc:
        logger.exception("Statement upload failed for user_id=%s", user["id"])
        raise HTTPException(500, "Could not process the statement. Check backend logs.") from exc


@router.get("/{statement_id}")
def get_statement(statement_id: str, user=Depends(current_user)):
    try:
        return workflow.get(user["id"], statement_id)
    except ValueError as exc:
        raise HTTPException(404, str(exc))
    except Exception as exc:
        logger.exception("Statement retrieval failed for statement_id=%s", statement_id)
        raise HTTPException(500, "Could not retrieve the statement.") from exc


@router.post("/{statement_id}/confirm")
def confirm_statement(statement_id: str, payload: StatementImportRequest, user=Depends(current_user)):
    try:
        return workflow.confirm(user["id"], statement_id, [str(value) for value in payload.selected_item_ids])
    except ValueError as exc:
        raise HTTPException(400, str(exc))
    except Exception as exc:
        logger.exception("Statement confirmation failed for user_id=%s statement_id=%s", user["id"], statement_id)
        raise HTTPException(500, "Could not import the selected transactions. Check backend logs.") from exc


@router.post("/{statement_id}/ignore")
def ignore_statement(statement_id: str, user=Depends(current_user)):
    try:
        return workflow.ignore(user["id"], statement_id)
    except ValueError as exc:
        raise HTTPException(404, str(exc))
    except Exception as exc:
        logger.exception("Statement ignore failed for user_id=%s statement_id=%s", user["id"], statement_id)
        raise HTTPException(500, "Could not discard the extracted transactions.") from exc