"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ResultsView } from "@/components/results/results-view";
import { getSessionItem, STORAGE_KEYS } from "@/lib/utils/session-storage";
import type { AnalysisResponse } from "@/types";

// Helper function to normalize Master Report JSON and Initial Scan into a standard format
function normalizeReportData(rawData: any) {
  if (!rawData) return null;

  // Clone raw data to avoid mutating original state
  const clone = JSON.parse(JSON.stringify(rawData));

  // Extract deeply nested sections
  const cvSection = clone.cv_analysis_section || clone;
  const cvResultObj = cvSection.cv_analysis_result || cvSection;

  const breakdown = cvSection.cv_fit_breakdown || clone.cv_fit_breakdown || {};
  const scores = breakdown.component_scores_0_to_1 || breakdown;

  // 1. Extract overall fit score
  const fitScore = clone.final_job_fit_score ?? clone.cv_fit_score ?? cvSection.cv_fit_score ?? cvResultObj.cv_fit_score ?? 0;

  // 2. Force cv_fit_breakdown to mirror Screen 2 format
  clone.cv_fit_breakdown = {
    component_scores_0_to_1: {
      skills_coverage: scores.skills_coverage ?? scores.skills_match ?? 0,
      experience: scores.experience ?? scores.experience_match ?? 0,
      education: scores.education ?? scores.education_match ?? 0,
      semantic_similarity: scores.semantic_similarity ?? clone.semantic_similarity_score ?? cvSection.semantic_similarity_score ?? scores.keyword_match ?? 0,
    }
  };

  // 3. Force cv_analysis_result to contain exact Screen 2 fields (reading from the nested cvResultObj)
  clone.cv_analysis_result = {
    matched_skills: cvResultObj.matched_skills || clone.matched_skills || [],
    missing_skills: cvResultObj.missing_skills || clone.missing_skills || [], // Always uses short tags from missing_skills array
    strengths: cvResultObj.strengths || clone.strengths || [],
    weaknesses: cvResultObj.weaknesses || cvResultObj.gaps || clone.weaknesses || clone.gaps || [],
    matched_keywords: cvResultObj.matched_keywords || clone.matched_keywords || [],
    missing_keywords: cvResultObj.missing_keywords || clone.missing_keywords || [],
    cv_fit_score: fitScore,
  };

  // 4. CRITICAL: Delete raw cv_analysis_section so child components don't bypass cv_analysis_result
  delete clone.cv_analysis_section;

  return clone;
}

export default function OverviewPage() {
  const router = useRouter();
  const [data, setData] = useState<AnalysisResponse | any>(null);

  useEffect(() => {
    const result = getSessionItem<AnalysisResponse>(STORAGE_KEYS.ANALYSIS_RESULT);
    if (!result) {
      router.replace("/");
      return;
    }
    setData(normalizeReportData(result));
  }, [router]);

  if (!data) return null;

  return <ResultsView data={data} />;
}
