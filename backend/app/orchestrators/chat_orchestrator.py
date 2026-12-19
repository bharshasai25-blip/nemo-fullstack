from app.ai.graph import run_nemo_graph
from app.repositories.chat_repository import ChatRepository


class ChatOrchestrator:
    """Application entry point for Nemo chat and persisted conversation history."""

    def __init__(self):
        self.chat_repository = ChatRepository()

    def send_message(self, user_id: str, message: str):
        # Generate first, then persist the complete exchange. This avoids leaving
        # unanswered user messages in history when the AI request fails.
        result = run_nemo_graph(user_id, message)
        reply = result.get("reply")
        if not isinstance(reply, str) or not reply.strip():
            raise RuntimeError("Nemo returned an empty reply; the exchange was not saved.")

        self.chat_repository.save_exchange(user_id, message, reply)
        return result

    def get_history(self, user_id: str):
        return self.chat_repository.list_for_user(user_id)
