from __future__ import annotations

from datetime import date, datetime
from decimal import Decimal
from zoneinfo import ZoneInfo

from app.repositories.transaction_repository import TransactionRepository
from app.repositories.profile_repository import ProfileRepository

FINANCIAL_TIMEZONE = ZoneInfo("Asia/Kolkata")
ZERO = Decimal("0.00")


class FinancialService:
    def __init__(self, transactions=None, profiles=None):
        self.transactions = transactions or TransactionRepository()
        self.profiles = profiles or ProfileRepository()

    @staticmethod
    def today() -> date:
        """Use India time consistently, including when the backend is hosted abroad."""
        return datetime.now(FINANCIAL_TIMEZONE).date()

    @staticmethod
    def summarize_rows(rows: list[dict]) -> dict:
        """Calculate totals deterministically from the exact rows supplied."""
        income = ZERO
        expenses = ZERO
        categories: dict[str, Decimal] = {}
        for row in rows:
            amount = Decimal(str(row.get("amount") or 0))
            kind = str(row.get("kind") or "").lower()
            if kind == "income":
                income += amount
            elif kind == "expense":
                expenses += amount
                category = str(row.get("category") or "Other")
                categories[category] = categories.get(category, ZERO) + amount

        return {
            "income": format(income, ".2f"),
            "expenses": format(expenses, ".2f"),
            "net_cash_flow": format(income - expenses, ".2f"),
            "transaction_count": len(rows),
            "category_breakdown": [
                {"category": name, "amount": format(amount, ".2f")}
                for name, amount in sorted(categories.items(), key=lambda item: item[1], reverse=True)
            ],
        }

    def summary_for_period(self, user_id: str, start_date: str | None, end_date: str | None) -> dict:
        rows = self.transactions.list_between(user_id, start_date=start_date, end_date=end_date)
        return self.summarize_rows(rows)

    def dashboard(self, user_id: str):
        """Keep the dashboard's existing current-month behaviour."""
        today = self.today()
        start = today.replace(day=1).isoformat()
        tx = self.transactions.list_between(user_id, start_date=start, end_date=today.isoformat())
        profile = self.profiles.get(user_id) or {}
        summary = self.summarize_rows(tx)

        recorded_income = Decimal(summary["income"])
        expenses = Decimal(summary["expenses"])
        entered_income = Decimal(str(profile.get("monthly_income") or 0))
        income = recorded_income if recorded_income > 0 else entered_income

        return {
            "currency": profile.get("currency", "INR"),
            "income": float(income),
            "income_source": "transactions" if recorded_income > 0 else "entered_by_user",
            "expenses": float(expenses),
            "remaining": float(income - expenses),
            "category_breakdown": summary["category_breakdown"],
            "recent_transactions": tx[:5],
            "period_start": start,
            "period_end": today.isoformat(),
        }
