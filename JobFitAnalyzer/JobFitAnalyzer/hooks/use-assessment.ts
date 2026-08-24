"use client";
// ---------------------------------------------------------------------------
// hooks/use-assessment.ts — POST /api/v1/assessment/generate
// ---------------------------------------------------------------------------

import { useQuery } from "@tanstack/react-query";
import { generateAssessment } from "@/lib/api/assessment";
import type { AssessmentGenerateResponse } from "@/types";

export function useAssessment(analysisId: string | null) {
  return useQuery<AssessmentGenerateResponse, Error>({
    queryKey: ["assessment", analysisId],
    queryFn: () => generateAssessment(analysisId!),
    enabled: !!analysisId,
    staleTime: Infinity, // Deduplicate during React 18 StrictMode
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });
}
