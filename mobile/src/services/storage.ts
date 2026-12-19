// Private statement files are uploaded through the authenticated FastAPI endpoint.
// The mobile app never receives or uses the Supabase service-role key.
export const storageService = { privateUploadEndpoint: '/api/statements/upload' };
