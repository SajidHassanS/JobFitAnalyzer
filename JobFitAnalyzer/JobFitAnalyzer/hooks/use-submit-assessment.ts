"use client";
// ---------------------------------------------------------------------------
// hooks/use-submit-assessment.ts — POST /api/v1/assessment/submit
// ---------------------------------------------------------------------------

import { useMutation } from "@tanstack/react-query";
import { submitAssessment } from "@/lib/api/assessment";
import type { AssessmentSubmitPayload, AssessmentSubmitResponse } from "@/types";

export function useSubmitAssessment() {
  return useMutation<AssessmentSubmitResponse, Error, AssessmentSubmitPayload>({
    mutationFn: submitAssessment,
  });
}
