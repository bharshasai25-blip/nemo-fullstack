from supabase import Client, create_client
from app.core.config import settings

# The service-role client is backend-only. Never expose its key to the mobile app.
auth_client: Client = create_client(settings.supabase_url, settings.supabase_anon_key)
db: Client = create_client(settings.supabase_url, settings.supabase_service_role_key)
