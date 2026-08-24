// ---------------------------------------------------------------------------
// lib/utils/sanitize.ts — User-input sanitization
// ---------------------------------------------------------------------------

const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#x27;",
};

const ENTITY_REGEX = /[&<>"']/g;

export function sanitizeText(input: string): string {
  return input.replace(ENTITY_REGEX, (char) => HTML_ENTITIES[char] || char);
}

export function normalizeInput(input: string): string {
  return input.trim().replace(/\r\n/g, "\n");
}
