from app.repositories.profile_repository import ProfileRepository

class ProfileService:
    def __init__(self, repository: ProfileRepository | None = None):
        self.repository = repository or ProfileRepository()

    def get_profile(self, user_id: str):
        return self.repository.get(user_id)

    def save_profile(self, user_id: str, payload: dict):
        return self.repository.upsert(user_id, payload)
