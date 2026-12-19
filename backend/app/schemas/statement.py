from uuid import UUID
from pydantic import BaseModel, Field

class StatementImportRequest(BaseModel):
    selected_item_ids: list[UUID] = Field(min_length=1, max_length=1000)
