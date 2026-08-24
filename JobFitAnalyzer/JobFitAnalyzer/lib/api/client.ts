// ---------------------------------------------------------------------------
// lib/api/client.ts — Fetch wrapper with FastAPI envelope unwrapping
// ---------------------------------------------------------------------------

import { API_BASE_URL } from "@/config";
import type { APIResponse } from "@/types";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

/**
 * Fetch wrapper for FastAPI backend endpoints.
 * Automatically prepends API_BASE_URL, sets JSON headers, and unwraps
 * the backend success envelope: `{ "success": true, "message": "...", "data": T }`.
 */
export async function apiClient<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, headers: customHeaders, ...rest } = options;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...customHeaders,
  };

  const isFormData = body instanceof FormData;
  if (isFormData) {
    delete (headers as Record<string, string>)["Content-Type"];
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...rest,
    headers,
    body: isFormData ? (body as FormData) : body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown server error");
    let parsedMessage = errorText;
    try {
      const jsonErr = JSON.parse(errorText);
      if (jsonErr.message) parsedMessage = jsonErr.message;
      else if (jsonErr.detail) parsedMessage = typeof jsonErr.detail === "string" ? jsonErr.detail : JSON.stringify(jsonErr.detail);
    } catch {
      // Use raw text
    }
    throw new ApiError(response.status, parsedMessage);
  }

  const json = (await response.json()) as APIResponse<T>;

  // Envelope unwrapping
  if (json && typeof json === "object" && "success" in json) {
    if (!json.success) {
      throw new ApiError(response.status, json.message || "API request failed");
    }
    return json.data;
  }

  // Fallback if direct response without envelope
  return json as unknown as T;
}
