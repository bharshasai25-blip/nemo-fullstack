from app.repositories.transaction_repository import TransactionRepository

class TransactionService:
    def __init__(self, repository: TransactionRepository | None = None):
        self.repository = repository or TransactionRepository()

    def list_transactions(self, user_id: str):
        return self.repository.list_for_user(user_id)

    def create_transaction(self, user_id: str, payload: dict):
        # Input types and positive amount are enforced by the Pydantic schema.
        payload["category"] = payload["category"].strip()
        if not payload["category"]:
            raise ValueError("Transaction category cannot be empty")
        return self.repository.create(user_id, payload)

    def delete_transaction(self, user_id: str, transaction_id: str):
        return self.repository.delete(user_id, transaction_id)
