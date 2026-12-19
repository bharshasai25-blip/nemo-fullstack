from app.services.financial_service import FinancialService
from app.services.budget_service import BudgetService
from app.services.savings_service import SavingsService

class FinancialOrchestrator:
    """Composes dashboard data from independent financial domains."""
    def __init__(self, financial=None, budgets=None, savings=None):
        self.financial = financial or FinancialService()
        self.budgets = budgets or BudgetService()
        self.savings = savings or SavingsService()
    def dashboard(self, user_id: str):
        summary = self.financial.dashboard(user_id)
        # Keep this endpoint's response compatible with the current mobile UI.
        return summary
    def full_financial_context(self, user_id: str):
        return {
            "dashboard": self.financial.dashboard(user_id),
            "budgets": self.budgets.list_budgets(user_id),
            "savings_goals": self.savings.list_goals(user_id),
        }
