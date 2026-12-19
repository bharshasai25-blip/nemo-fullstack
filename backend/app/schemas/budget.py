from datetime import date
from decimal import Decimal
from pydantic import BaseModel, Field

class BudgetUpsert(BaseModel):
    category: str = Field(min_length=1, max_length=80)
    monthly_limit: Decimal = Field(gt=0, max_digits=14, decimal_places=2)
    month: date
