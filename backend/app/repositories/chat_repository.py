from datetime import datetime, timedelta, timezone

from app.core.database import db


class ChatRepository:
    """Persists and retrieves messages for one authenticated Nemo user."""

    TABLE = "chat_messages"
    PAGE_SIZE = 500

    def save_exchange(self, user_id: str, user_message: str, assistant_message: str) -> None:
        # Use explicit, sequential timestamps so the two messages always render
        # in user-then-assistant order, even when inserted in the same request.
        created_at = datetime.now(timezone.utc)
        rows = [
            {
                "user_id": user_id,
                "role": "user",
                "content": user_message,
                "created_at": created_at.isoformat(),
            },
            {
                "user_id": user_id,
                "role": "assistant",
                "content": assistant_message,
                "created_at": (created_at + timedelta(milliseconds=1)).isoformat(),
            },
        ]

        result = db.table(self.TABLE).insert(rows).execute()
        if not result.data or len(result.data) != 2:
            raise RuntimeError("The chat exchange could not be saved to the database.")

    def list_for_user(self, user_id: str) -> list[dict]:
        """Return the user's complete history in chronological order."""
        messages: list[dict] = []
        offset = 0

        while True:
            result = (
                db.table(self.TABLE)
                .select("id,role,content,created_at")
                .eq("user_id", user_id)
                .order("created_at", desc=False)
                .order("id", desc=False)
                .range(offset, offset + self.PAGE_SIZE - 1)
                .execute()
            )
            page = result.data or []
            messages.extend(page)

            if len(page) < self.PAGE_SIZE:
                break
            offset += self.PAGE_SIZE

        return messages
