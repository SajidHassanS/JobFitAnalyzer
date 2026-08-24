// ---------------------------------------------------------------------------
// lib/utils/session-storage.ts — sessionStorage wrapper
// ---------------------------------------------------------------------------

const STORAGE_PREFIX = "jfa_";

function getKey(key: string): string {
  return `${STORAGE_PREFIX}${key}`;
}

function isAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const test = "__storage_test__";
    window.sessionStorage.setItem(test, test);
    window.sessionStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
}

export function setSessionItem<T>(key: string, value: T): void {
  if (!isAvailable()) return;
  try {
    window.sessionStorage.setItem(getKey(key), JSON.stringify(value));
  } catch {
    // Storage full or unavailable
  }
}

export function getSessionItem<T>(key: string): T | null {
  if (!isAvailable()) return null;
  try {
    const raw = window.sessionStorage.getItem(getKey(key));
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function removeSessionItem(key: string): void {
  if (!isAvailable()) return;
  try {
    window.sessionStorage.removeItem(getKey(key));
  } catch {
    // Silently fail
  }
}

export function clearSession(): void {
  if (!isAvailable()) return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.sessionStorage.length; i++) {
      const k = window.sessionStorage.key(i);
      if (k?.startsWith(STORAGE_PREFIX)) keys.push(k);
    }
    keys.forEach((k) => window.sessionStorage.removeItem(k));
  } catch {
    // Silently fail
  }
}

export const STORAGE_KEYS = {
  ANALYSIS_RESULT: "analysis_result",
  ANALYSIS_ID: "analysis_id",
  ASSESSMENT_RESULT: "assessment_result",
  UPLOAD_FORM: "upload_form",
  TEMP_JD: "temp_jd_input",
  TEMP_CV: "temp_cv_input",
} as const;
