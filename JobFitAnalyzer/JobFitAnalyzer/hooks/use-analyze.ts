"use client";
// ---------------------------------------------------------------------------
// hooks/use-analyze.ts — POST /api/v1/analysis
// ---------------------------------------------------------------------------

import { useMutation } from "@tanstack/react-query";
import { submitAnalysis } from "@/lib/api/analyze";
import type { AnalysisCreatePayload, AnalysisResponse } from "@/types";

export function useAnalyze() {
  return useMutation<AnalysisResponse, Error, AnalysisCreatePayload>({
    mutationFn: submitAnalysis,
  });
}
