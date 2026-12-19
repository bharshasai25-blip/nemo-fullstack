from app.services.profile_service import ProfileService

class OnboardingOrchestrator:
    """Coordinates profile persistence; additional onboarding stages can be added here."""
    def __init__(self, profiles=None): self.profiles = profiles or ProfileService()
    def get_profile(self, user_id: str): return self.profiles.get_profile(user_id)
    def save_profile(self, user_id: str, payload: dict): return self.profiles.save_profile(user_id, payload)
