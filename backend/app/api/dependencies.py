from app.core.security import get_current_user

# Shared dependency import point for route modules.
current_user = get_current_user
