from app.core.database import db

class SavingsRepository:
    def list_for_user(self, user_id: str):
        return db.table("savings_goals").select("*").eq("user_id", user_id).order("created_at", desc=True).execute().data or []

    def create(self, user_id: str, payload: dict):
        result = db.table("savings_goals").insert({**payload, "user_id": user_id}).execute()
        return result.data[0]
