"use client";

import { ScoreOverview } from "./score-overview";
import { MatchedSkillsPanel } from "./matched-skills-panel";
import { MissingSkillsPanel } from "./missing-skills-panel";
import { StrengthsGapsPanel } from "./strengths-gaps-panel";
import { RecommendationsPanel } from "./recommendations-panel";
import { AccordionItem, AccordionGroup } from "@/components/ui/accordion";
import type { AnalysisResponse } from "@/types";

// ---------------------------------------------------------------------------
// ResultsView — THE shared component for Screen 2 & Master Report Overview
// ---------------------------------------------------------------------------

export interface ResultsViewProps {
  data: AnalysisResponse | any;
  recommendations?: string[] | string | null;
}

export function ResultsView({ data, recommendations }: ResultsViewProps) {
  // 1. Extract CV result (strictly from cv_analysis_result or fallback to root data)
  // CRITICAL: We do NOT fallback to data.cv_analysis_section here anymore.
  const cvResult = data?.cv_analysis_result || data || {};

  // 2. Score Resolution
  const fitScore = Math.round(
    data?.final_job_fit_score ?? data?.cv_fit_score ?? cvResult?.cv_fit_score ?? 0
  );

  // 3. Breakdown Resolution
  const breakdown = data?.cv_fit_breakdown || cvResult?.cv_fit_breakdown || {};

  // 4. Skills & Arrays Resolution
  const matchedSkills = cvResult?.matched_skills ?? [];
  const missingSkills = cvResult?.missing_skills ?? [];
  const strengths = cvResult?.strengths ?? [];
  const weaknesses = cvResult?.weaknesses ?? cvResult?.gaps ?? [];

  // 5. Recommendations Fallback
  const resolvedRecommendations =
    recommendations ||
    data?.candidate_recommendation ||
    cvResult?.candidate_recommendation;

  return (
    <div className="flex flex-col gap-5 animate-fade-in-up">
      {/* Score overview — always visible */}
      <ScoreOverview
        fitScore={fitScore}
        breakdown={breakdown}
      />

      {/* Accordion sections — all start collapsed */}
      <AccordionGroup>
        <AccordionItem id="matched-skills" title="Matched Skills">
          <MatchedSkillsPanel skills={matchedSkills} />
        </AccordionItem>

        <AccordionItem id="missing-skills" title="Missing Skills">
          <MissingSkillsPanel skills={missingSkills} />
        </AccordionItem>

        <AccordionItem id="strengths-gaps" title="Key Strength and Gaps">
          <StrengthsGapsPanel
            strengths={strengths}
            gaps={weaknesses}
          />
        </AccordionItem>

        <AccordionItem id="recommendations" title="Recommendations">
          <RecommendationsPanel recommendations={resolvedRecommendations} />
        </AccordionItem>
      </AccordionGroup>
    </div>
  );
}