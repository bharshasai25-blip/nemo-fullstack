from app.core.database import db

class ProfileRepository:
    def get(self, user_id: str):
        result = db.table("financial_profiles").select("*").eq("user_id", user_id).maybe_single().execute()
        return result.data or {}

    def upsert(self, user_id: str, payload: dict):
        data = {**payload, "user_id": user_id}
        result = db.table("financial_profiles").upsert(data, on_conflict="user_id").execute()
        return result.data[0] if result.data else data
