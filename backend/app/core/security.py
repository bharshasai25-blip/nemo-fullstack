from fastapi import Header, HTTPException
from app.core.database import auth_client

def get_current_user(authorization: str | None = Header(default=None)) -> dict:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    token = authorization.split(" ", 1)[1].strip()
    try:
        result = auth_client.auth.get_user(token)
        user = result.user
        if not user:
            raise ValueError("No authenticated user")
        return {"id": str(user.id), "email": user.email}
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
