from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.routes import profile, transactions, dashboard, budgets, savings, statements, chat

app = FastAPI(title=settings.app_name, version="0.2.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

@app.get("/health", tags=["health"])
def health(): return {"status": "ok"}

for route in (profile.router, transactions.router, dashboard.router, budgets.router, savings.router, statements.router, chat.router):
    app.include_router(route)
