from app.core.database import db

class StatementRepository:
    def save_upload(self, user_id: str, storage_path: str, filename: str, file_type: str):
        result = db.table("bank_statements").insert({
            "user_id": user_id, "storage_path": storage_path,
            "original_filename": filename, "file_type": file_type,
            "status": "review_required",
        }).execute()
        return result.data[0]

    def get_for_user(self, user_id: str, statement_id: str):
        result = db.table("bank_statements").select("*").eq("id", statement_id).eq("user_id", user_id).limit(1).execute()
        return result.data[0] if result.data else None

    def add_items(self, items: list[dict]):
        if not items:
            return []
        result = db.table("statement_items").insert(items).execute()
        return result.data or []

    def list_items(self, user_id: str, statement_id: str):
        result = db.table("statement_items").select("*").eq("statement_id", statement_id).eq("user_id", user_id).order("transaction_date").execute()
        return result.data or []

    def existing_fingerprints(self, user_id: str, fingerprints: list[str]):
        if not fingerprints:
            return set()
        found = set()
        # Keep query URLs short enough for PostgREST/proxy limits on large statements.
        for start in range(0, len(fingerprints), 100):
            chunk = fingerprints[start:start + 100]
            result = db.table("transactions").select("import_fingerprint").eq("user_id", user_id).in_("import_fingerprint", chunk).execute()
            found.update(row["import_fingerprint"] for row in (result.data or []) if row.get("import_fingerprint"))
        return found

    def mark_items(self, user_id: str, statement_id: str, item_ids: list[str], status: str):
        if not item_ids:
            return
        db.table("statement_items").update({"status": status}).eq("user_id", user_id).eq("statement_id", statement_id).in_("id", item_ids).execute()

    def update_statement(self, user_id: str, statement_id: str, values: dict):
        result = db.table("bank_statements").update(values).eq("id", statement_id).eq("user_id", user_id).execute()
        return result.data[0] if result.data else None

    def delete_statement(self, user_id: str, statement_id: str):
        db.table("bank_statements").delete().eq("id", statement_id).eq("user_id", user_id).execute()
