from uuid import uuid4
from app.core.config import settings
from app.core.database import db
from app.repositories.statement_repository import StatementRepository
from app.repositories.transaction_repository import TransactionRepository
from app.services.statement_parser import parse_statement

class StatementService:
    def __init__(self, repository=None, transactions=None):
        self.repository = repository or StatementRepository()
        self.transactions = transactions or TransactionRepository()

    async def upload_statement(self, user_id: str, filename: str, content_type: str, content: bytes):
        filename = (filename or "statement").strip()
        extension = filename.lower().rsplit(".", 1)[-1] if "." in filename else ""
        if extension not in {"pdf", "csv"}:
            raise ValueError("Only PDF and CSV bank statements are supported")
        if not content:
            raise ValueError("The uploaded file is empty")
        if len(content) > settings.max_statement_size_mb * 1024 * 1024:
            raise ValueError(f"File must be smaller than {settings.max_statement_size_mb} MB")
        if extension == "pdf" and not content.startswith(b"%PDF"):
            raise ValueError("The uploaded file is not a valid PDF")
        if extension == "csv" and content.startswith(b"%PDF"):
            raise ValueError("The file extension does not match its contents")

        # Parse before storing so unsupported layouts do not leave orphaned files.
        extracted = parse_statement(filename, content)
        if len(extracted) > 1000:
            raise ValueError("This statement contains more than 1,000 transactions. Split it into smaller files.")

        file_type = "pdf" if extension == "pdf" else "csv"
        storage_path = f"{user_id}/{uuid4()}.{file_type}"
        db.storage.from_("bank-statements").upload(storage_path, content, {"content-type": "application/pdf" if file_type == "pdf" else "text/csv"})
        statement = None
        try:
            statement = self.repository.save_upload(user_id, storage_path, filename, file_type)
            fingerprints = [row["fingerprint"] for row in extracted]
            existing = self.repository.existing_fingerprints(user_id, fingerprints)
            seen = set(existing)
            staged = []
            for row in extracted:
                item_status = "duplicate" if row["fingerprint"] in seen else "pending"
                seen.add(row["fingerprint"])
                staged.append({
                    "statement_id": statement["id"], "user_id": user_id,
                    "transaction_date": row["transaction_date"], "description": row["description"],
                    "kind": row["kind"], "amount": row["amount"], "category": row["category"],
                    "balance": row["balance"], "reference": row["reference"],
                    "fingerprint": row["fingerprint"], "status": item_status,
                })
            items = self.repository.add_items(staged)
            pending_count = sum(1 for item in items if item["status"] == "pending")
            duplicates_count = len(items) - pending_count
            self.repository.update_statement(user_id, statement["id"], {
                "status": "review_required" if pending_count else "duplicates_found",
                "extracted_count": len(items), "duplicate_count": duplicates_count,
            })
            return {
                "statement": {**statement, "status": "review_required", "extracted_count": len(items), "duplicate_count": duplicates_count},
                "items": items,
                "summary": {"extracted": len(items), "ready_to_import": pending_count, "duplicates": duplicates_count},
            }
        except Exception:
            if statement:
                try:
                    self.repository.delete_statement(user_id, statement["id"])
                except Exception:
                    pass
            try:
                db.storage.from_("bank-statements").remove([storage_path])
            except Exception:
                pass
            raise

    def get_statement(self, user_id: str, statement_id: str):
        statement = self.repository.get_for_user(user_id, statement_id)
        if not statement:
            raise ValueError("Statement not found")
        return {"statement": statement, "items": self.repository.list_items(user_id, statement_id)}

    def confirm_import(self, user_id: str, statement_id: str, selected_item_ids: list[str]):
        statement = self.repository.get_for_user(user_id, statement_id)
        if not statement:
            raise ValueError("Statement not found")
        items = self.repository.list_items(user_id, statement_id)
        selected = set(selected_item_ids)
        eligible = [item for item in items if item["id"] in selected and item["status"] == "pending"]
        if not eligible:
            raise ValueError("Select at least one new transaction to import")

        transaction_payloads = [{
            "kind": item["kind"], "amount": item["amount"], "category": item["category"],
            "description": item["description"], "transaction_date": item["transaction_date"],
            "source": f"statement_{statement.get('file_type', 'file')}",
            "statement_id": statement_id, "import_fingerprint": item["fingerprint"],
        } for item in eligible]
        inserted_fingerprints = self.transactions.create_imported_many(user_id, transaction_payloads)
        imported_ids = [item["id"] for item in eligible if item["fingerprint"] in inserted_fingerprints]
        duplicate_ids = [item["id"] for item in eligible if item["fingerprint"] not in inserted_fingerprints]
        self.repository.mark_items(user_id, statement_id, imported_ids, "imported")
        self.repository.mark_items(user_id, statement_id, duplicate_ids, "duplicate")
        # Rows unchecked in the review screen are explicitly left out of this import.
        unselected_ids = [item["id"] for item in items if item["status"] == "pending" and item["id"] not in selected]
        self.repository.mark_items(user_id, statement_id, unselected_ids, "ignored")
        refreshed = self.repository.list_items(user_id, statement_id)
        pending = sum(1 for item in refreshed if item["status"] == "pending")
        imported_total = sum(1 for item in refreshed if item["status"] == "imported")
        duplicate_total = sum(1 for item in refreshed if item["status"] == "duplicate")
        status = "imported" if pending == 0 else "review_required"
        self.repository.update_statement(user_id, statement_id, {
            "status": status, "imported_count": imported_total, "duplicate_count": duplicate_total,
        })
        return {"statement_id": statement_id, "imported_count": len(imported_ids), "duplicate_count": len(duplicate_ids), "remaining_to_review": pending}

    def ignore_pending(self, user_id: str, statement_id: str):
        statement = self.repository.get_for_user(user_id, statement_id)
        if not statement:
            raise ValueError("Statement not found")
        items = self.repository.list_items(user_id, statement_id)
        pending_ids = [item["id"] for item in items if item["status"] == "pending"]
        self.repository.mark_items(user_id, statement_id, pending_ids, "ignored")
        refreshed = self.repository.list_items(user_id, statement_id)
        imported = sum(1 for item in refreshed if item["status"] == "imported")
        duplicates = sum(1 for item in refreshed if item["status"] == "duplicate")
        self.repository.update_statement(user_id, statement_id, {
            "status": "ignored" if imported == 0 else "imported",
            "imported_count": imported, "duplicate_count": duplicates,
        })
        return {"statement_id": statement_id, "ignored_count": len(pending_ids)}
