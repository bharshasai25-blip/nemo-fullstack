from app.services.statement_service import StatementService

class StatementOrchestrator:
    """Coordinates statement upload, extraction, review and transaction import."""
    def __init__(self, statements=None):
        self.statements = statements or StatementService()

    async def upload(self, user_id: str, filename: str, content_type: str, content: bytes):
        return await self.statements.upload_statement(user_id, filename, content_type, content)

    def get(self, user_id: str, statement_id: str):
        return self.statements.get_statement(user_id, statement_id)

    def confirm(self, user_id: str, statement_id: str, selected_item_ids: list[str]):
        return self.statements.confirm_import(user_id, statement_id, selected_item_ids)

    def ignore(self, user_id: str, statement_id: str):
        return self.statements.ignore_pending(user_id, statement_id)
