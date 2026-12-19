from app.services.transaction_service import TransactionService

class TransactionOrchestrator:
    """Coordinates transaction use cases; individual rules remain in services."""
    def __init__(self, transactions=None): self.transactions = transactions or TransactionService()
    def list(self, user_id: str): return self.transactions.list_transactions(user_id)
    def create(self, user_id: str, payload: dict): return self.transactions.create_transaction(user_id, payload)
    def delete(self, user_id: str, transaction_id: str): return self.transactions.delete_transaction(user_id, transaction_id)
