from datetime import date
from decimal import Decimal
from typing import Literal
from pydantic import BaseModel, Field

class TransactionCreate(BaseModel):
    kind: Literal["income", "expense"]
    amount: Decimal = Field(gt=0, max_digits=14, decimal_places=2)
    category: str = Field(min_length=1, max_length=80)
    description: str | None = Field(default=None, max_length=300)
    transaction_date: date
