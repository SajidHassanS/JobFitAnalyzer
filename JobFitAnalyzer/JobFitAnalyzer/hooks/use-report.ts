"use client";
// ---------------------------------------------------------------------------
// hooks/use-report.ts — GET /api/v1/report/{analysis_id}
// ---------------------------------------------------------------------------

import { useQuery } from "@tanstack/react-query";
import { getReport } from "@/lib/api/report";
import type { ReportResponse } from "@/types";

export function useReport(analysisId: string | null) {
  return useQuery<ReportResponse, Error>({
    queryKey: ["report", analysisId],
    queryFn: () => getReport(analysisId!),
    enabled: !!analysisId,
  });
}
