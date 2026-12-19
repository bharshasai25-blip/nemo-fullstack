from typing import TypedDict

class NemoState(TypedDict, total=False):
    user_id: str
    message: str
    financial_context: dict
    reply: str
