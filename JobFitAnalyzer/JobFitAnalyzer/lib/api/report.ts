// ---------------------------------------------------------------------------
// lib/api/report.ts — Final report API endpoints
// ---------------------------------------------------------------------------

import { apiClient } from "./client";
import type { ReportResponse } from "@/types";

export async function getReport(
  analysisId: string,
): Promise<ReportResponse> {
  return apiClient<ReportResponse>(`/report/${analysisId}`);
}
