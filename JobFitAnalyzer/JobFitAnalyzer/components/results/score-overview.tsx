"use client";

import { ScoreCircle } from "@/components/ui/score-circle";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { CVFitBreakdown } from "@/types";

// ---------------------------------------------------------------------------
// ScoreOverview — Overall CV Fit section (circle + progress bars)
// ---------------------------------------------------------------------------

export interface ScoreOverviewProps {
  fitScore: number;
  matchLevel?: string;
  breakdown?: CVFitBreakdown | any;
}

function getMatchLevel(score: number): string {
  if (score >= 80) return "Good Fit";
  if (score >= 60) return "Moderate Fit";
  return "Bad Fit";
}

export function ScoreOverview({
  fitScore,
  matchLevel,
  breakdown,
}: ScoreOverviewProps) {
  // 1. Exact backend keys mapping with safe fallback for raw data
  const scores = breakdown?.component_scores_0_to_1 || breakdown || {};
  const rawSkills = scores.skills_coverage ?? scores.skills_match ?? 0;
  const rawExp = scores.experience ?? scores.experience_match ?? 0;
  const rawEdu = scores.education ?? scores.education_match ?? 0;
  const rawKeyword = scores.semantic_similarity ?? scores.keyword_match ?? 0;

  // 2. Convert decimal (0-1) to percentage (0-100) if value <= 1
  const skillsMatch = Math.round(rawSkills <= 1 ? rawSkills * 100 : rawSkills);
  const experienceMatch = Math.round(rawExp <= 1 ? rawExp * 100 : rawExp);
  const educationMatch = Math.round(rawEdu <= 1 ? rawEdu * 100 : rawEdu);
  const keywordMatch = Math.round(rawKeyword <= 1 ? rawKeyword * 100 : rawKeyword);

  const displayMatchLevel = matchLevel || getMatchLevel(fitScore);

  return (
    <div className="rounded-[16px] border border-[#edf0e8] bg-white p-6 shadow-sm animate-fade-in">
      <h2 className="text-base font-bold text-[#1f2740] mb-6">
        Overall CV Fit
      </h2>
      <div className="flex flex-col md:flex-row items-center gap-8">
        {/* Score circle */}
        <div className="shrink-0">
          <ScoreCircle score={fitScore} label={displayMatchLevel} size={160} />
        </div>

        {/* Breakdown bars */}
        <div className="flex-1 w-full flex flex-col gap-5">
          <ProgressBar label="Skills Match" value={skillsMatch} />
          <ProgressBar label="Experience Match" value={experienceMatch} />
          <ProgressBar label="Education Match" value={educationMatch} />
          <ProgressBar label="Keyword Match" value={keywordMatch} />
        </div>
      </div>
    </div>
  );
}