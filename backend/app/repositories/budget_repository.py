from app.core.database import db

class BudgetRepository:
    def list_for_user(self, user_id: str):
        return db.table("budgets").select("*").eq("user_id", user_id).order("month", desc=True).execute().data or []

    def upsert(self, user_id: str, payload: dict):
        result = db.table("budgets").upsert({**payload, "user_id": user_id}, on_conflict="user_id,category,month").execute()
        return result.data[0]
