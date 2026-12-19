from app.repositories.budget_repository import BudgetRepository

class BudgetService:
    def __init__(self, repository=None): self.repository = repository or BudgetRepository()
    def list_budgets(self, user_id: str): return self.repository.list_for_user(user_id)
    def save_budget(self, user_id: str, payload: dict): return self.repository.upsert(user_id, payload)
