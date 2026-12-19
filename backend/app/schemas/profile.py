from decimal import Decimal
from pydantic import BaseModel, Field

class ProfileUpsert(BaseModel):
    display_name: str | None = None
    currency: str = Field(default="INR", min_length=3, max_length=3)
    monthly_income: Decimal = Field(default=0, ge=0)
    onboarding_completed: bool = False
