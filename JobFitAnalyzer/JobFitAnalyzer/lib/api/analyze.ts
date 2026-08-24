// ---------------------------------------------------------------------------
// lib/api/analyze.ts — CV Analysis API endpoints
// ---------------------------------------------------------------------------

import { apiClient } from "./client";
import type { AnalysisCreatePayload, AnalysisResponse } from "@/types";

export async function submitAnalysis(
  payload: AnalysisCreatePayload,
): Promise<AnalysisResponse> {
  return apiClient<AnalysisResponse>("/analysis", {
    method: "POST",
    body: payload,
  });
}

export async function getAnalysis(
  analysisId: string,
): Promise<AnalysisResponse> {
  return apiClient<AnalysisResponse>(`/analysis/${analysisId}`);
}
