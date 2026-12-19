from datetime import date
from decimal import Decimal
from pydantic import BaseModel, Field, model_validator

class GoalCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    target_amount: Decimal = Field(gt=0, max_digits=14, decimal_places=2)
    saved_amount: Decimal = Field(default=0, ge=0, max_digits=14, decimal_places=2)
    target_date: date | None = None

    @model_validator(mode="after")
    def saved_not_above_target(self):
        if self.saved_amount > self.target_amount:
            raise ValueError("saved_amount cannot exceed target_amount")
        return self
