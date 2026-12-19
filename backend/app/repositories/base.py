from app.core.database import db

class SupabaseRepository:
    def __init__(self, table: str):
        self.table = table

    def for_user(self, user_id: str):
        return db.table(self.table).select("*").eq("user_id", user_id)
