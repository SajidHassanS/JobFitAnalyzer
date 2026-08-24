// ---------------------------------------------------------------------------
// lib/api/assessment.ts — Skill verification assessment API endpoints
// ---------------------------------------------------------------------------

import { apiClient } from "./client";
import type {
  AssessmentGenerateResponse,
  AssessmentSubmitPayload,
  AssessmentSubmitResponse,
} from "@/types";

export async function generateAssessment(
  analysisId: string,
): Promise<AssessmentGenerateResponse> {
  return apiClient<AssessmentGenerateResponse>("/assessment/generate", {
    method: "POST",
    body: { analysis_id: analysisId },
  });
}

export async function submitAssessment(
  payload: AssessmentSubmitPayload,
): Promise<AssessmentSubmitResponse> {
  return apiClient<AssessmentSubmitResponse>("/assessment/submit", {
    method: "POST",
    body: payload,
  });
}
