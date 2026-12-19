from app.ai.state import NemoState
from app.services.context_composer import ContextComposer
from app.services.ai_service import AIService

context_composer = ContextComposer()
ai_service = AIService()


def load_financial_context(state: NemoState) -> dict:
    """Retrieve user-scoped records for the exact period requested by the user."""
    context = context_composer.compose(state["user_id"], state["message"])
    summary = context.get("summary", {})
    period = context.get("period", {})
    context["dashboard"] = {
        "income": summary.get("income", "0.00"),
        "expenses": summary.get("expenses", "0.00"),
        "remaining": summary.get("calculated_remaining"),
        "net_cash_flow": summary.get("net_cash_flow"),
        "currency": context.get("currency", "INR"),
        "category_breakdown": summary.get("category_breakdown", []),
        "recent_transactions": context.get("matching_transactions", [])[:5],
        "period_start": period.get("start"),
        "period_end": period.get("end"),
        "period_label": period.get("label"),
        "transaction_count": summary.get("transaction_count", 0),
    }
    return {"financial_context": context}


def generate_reply(state: NemoState) -> dict:
    context = state.get("financial_context", {})
    reply = ai_service.generate_financial_reply(state["message"], context)
    return {"reply": reply}
