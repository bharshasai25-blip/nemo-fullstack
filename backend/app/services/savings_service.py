from app.repositories.savings_repository import SavingsRepository

class SavingsService:
    def __init__(self, repository=None): self.repository = repository or SavingsRepository()
    def list_goals(self, user_id: str): return self.repository.list_for_user(user_id)
    def create_goal(self, user_id: str, payload: dict): return self.repository.create(user_id, payload)
