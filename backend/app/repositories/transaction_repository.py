from __future__ import annotations

from app.core.database import db


class TransactionRepository:
    """User-scoped transaction access with date filtering and pagination."""

    PAGE_SIZE = 500

    def list_for_user(self, user_id: str, limit: int | None = 1000) -> list[dict]:
        return self.list_between(user_id, limit=limit)

    def list_between(
        self,
        user_id: str,
        start_date: str | None = None,
        end_date: str | None = None,
        limit: int | None = None,
    ) -> list[dict]:
        if start_date and end_date and start_date > end_date:
            return []
        if limit is not None and limit <= 0:
            return []

        rows: list[dict] = []
        offset = 0
        while limit is None or len(rows) < limit:
            page_size = self.PAGE_SIZE if limit is None else min(self.PAGE_SIZE, limit - len(rows))
            query = db.table("transactions").select("*").eq("user_id", user_id)
            if start_date:
                query = query.gte("transaction_date", start_date)
            if end_date:
                query = query.lte("transaction_date", end_date)
            page = query.order("transaction_date", desc=True).range(offset, offset + page_size - 1).execute().data or []
            rows.extend(page)
            if len(page) < page_size:
                break
            offset += len(page)
        return rows if limit is None else rows[:limit]

    def create(self, user_id: str, payload: dict):
        result = db.table("transactions").insert({**payload, "user_id": user_id}).execute()
        return result.data[0] if result.data else None

    def create_imported_many(self, user_id: str, payloads: list[dict]) -> set[str]:
        inserted_fingerprints: set[str] = set()
        for start in range(0, len(payloads), 100):
            batch = [{**row, "user_id": user_id} for row in payloads[start:start + 100]]
            result = db.table("transactions").upsert(
                batch,
                on_conflict="user_id,import_fingerprint",
                ignore_duplicates=True,
            ).execute()
            inserted_fingerprints.update(
                str(row["import_fingerprint"])
                for row in (result.data or [])
                if row.get("import_fingerprint")
            )
        return inserted_fingerprints
    '''
    def delete(self, user_id: str, transaction_id: str) -> bool:
        """Delete only a transaction owned by this user and verify the result.

        A minimal-return DELETE can produce an empty ``result.data`` even when
        the database deleted the row. Verify existence before and after instead
        of treating an empty response body as a failed deletion.
        """
        existing = (
            db.table("transactions")
            .select("id")
            .eq("id", transaction_id)
            .eq("user_id", user_id)
            .maybe_single()
            .execute()
            .data
        )
        if not existing:
            return False

        db.table("transactions").delete().eq("id", transaction_id).eq("user_id", user_id).execute()

        remaining = (
            db.table("transactions")
            .select("id")
            .eq("id", transaction_id)
            .eq("user_id", user_id)
            .maybe_single()
            .execute()
            .data
        )
        return not bool(remaining)
    '''
    def delete(self, user_id: str, transaction_id: str) -> bool:
        """Delete only a transaction owned by this user and verify the result.

        A minimal-return DELETE can produce an empty ``result.data`` even when
        the database deleted the row. Verify existence before and after instead
        of treating an empty response body as a failed deletion.
        """

        existing = (
        db.table("transactions")
        .select("id")
        .eq("id", transaction_id)
        .eq("user_id", user_id)
        .limit(1)
        .execute())

        if not (existing.data or []):
          return False

        db.table("transactions").delete().eq("id", transaction_id).eq("user_id", user_id).execute()

        remaining = (db.table("transactions")
        .select("id")
        .eq("id", transaction_id)
        .eq("user_id", user_id)
        .limit(1)
        .execute())
        return not bool(remaining.data)

    def list_since(self, user_id: str, start_date: str):
        return self.list_between(user_id, start_date=start_date)
