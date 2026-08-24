// ---------------------------------------------------------------------------
// config/index.ts — Application configuration
// ---------------------------------------------------------------------------

/**
 * Base URL for the FastAPI backend.
 * Set NEXT_PUBLIC_API_BASE_URL in .env.local to override.
 */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1";
