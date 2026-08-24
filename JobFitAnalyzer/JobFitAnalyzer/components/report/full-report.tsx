"use client";

import { ScoreOverview } from "@/components/results/score-overview";
import { MatchedSkillsPanel } from "@/components/results/matched-skills-panel";
import { MissingSkillsPanel } from "@/components/results/missing-skills-panel";
import { StrengthsGapsPanel } from "@/components/results/strengths-gaps-panel";
import { RecommendationsPanel } from "@/components/results/recommendations-panel";
import { AccordionItem, AccordionGroup } from "@/components/ui/accordion";
import { LearningTimeline } from "./learning-timeline";
import { SkillLevelDots, SkillIndicatorLegend } from "@/components/ui/skill-level-dots";
import type { ReportResponse, CVAnalysisResult, CVFitBreakdown, SkillLevel } from "@/types";

// ---------------------------------------------------------------------------
// FullReport — compiled master report view (Screen 6)
// ---------------------------------------------------------------------------

export interface FullReportProps {
  data: ReportResponse;
}

function getSkillLevel(accuracyPercent: number): SkillLevel {
  if (accuracyPercent >= 80) return "good";
  if (accuracyPercent >= 50) return "normal";
  return "weak";
}

export function FullReport({ data }: FullReportProps) {
  // Resilient extraction
  const cvSection = data.cv_analysis_section || {};
  const cvResult = (cvSection as any).cv_analysis_result || cvSection;
  const breakdown = (cvSection as any).cv_fit_breakdown || (data as any).cv_fit_breakdown || {};

  const fitScore = Math.round(data.final_job_fit_score ?? data.cv_fit_score ?? (cvSection as any).cv_fit_score ?? cvResult.cv_fit_score ?? 0);
  
  const matchedSkills = cvResult.matched_skills || (data as any).matched_skills || [];
  // MUST use short tags from missing_skills array, DO NOT fallback to data.skill_gap_analysis which has long rubric sentences
  const missingSkills = cvResult.missing_skills || (data as any).missing_skills || [];
  const strengths = cvResult.strengths || (data as any).strengths || [];
  const weaknesses = cvResult.weaknesses || cvResult.gaps || (data as any).weaknesses || (data as any).gaps || [];

  const assessmentSection = data.assessment_analysis_section as {
    skill_wise_accuracy?: Array<{ skill: string; accuracy_percent: number }>;
  } | undefined;

  const skillAccuracy = assessmentSection?.skill_wise_accuracy;

  return (
    <div className="flex flex-col gap-8 animate-fade-in-up">
      {/* Candidate Summary banner */}
      <div className="rounded-[14px] bg-[#f5f8ed] border border-[#edf0e8] p-5">
        <h2 className="text-base font-bold text-[#1f2740]">Candidate Summary</h2>
        <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-[#6b7280]">Candidate:</span>
            <p className="font-semibold text-[#1f2740]">{data.candidate_summary.full_name}</p>
          </div>
          <div>
            <span className="text-[#6b7280]">Applied Role:</span>
            <p className="font-semibold text-[#1f2740]">{data.candidate_summary.job_title_applied}</p>
          </div>
          <div>
            <span className="text-[#6b7280]">Overall Job Fit:</span>
            <p className="font-semibold text-[#90B200]">{fitScore}%</p>
          </div>
          {data.candidate_summary.seniority_level && (
            <div>
              <span className="text-[#6b7280]">Seniority:</span>
              <p className="font-semibold text-[#1f2740]">{data.candidate_summary.seniority_level}</p>
            </div>
          )}
        </div>
      </div>

      {/* Score overview */}
      <ScoreOverview
        fitScore={fitScore}
        breakdown={breakdown}
      />

      {/* 4 accordion sections — ALL collapsed by default */}
      <AccordionGroup>
        <AccordionItem id="report-matched-skills" title="Matched Skills">
          <MatchedSkillsPanel skills={matchedSkills} />
        </AccordionItem>

        <AccordionItem id="report-missing-skills" title="Missing Skills">
          <MissingSkillsPanel skills={missingSkills} />
        </AccordionItem>

        <AccordionItem id="report-strengths-gaps" title="Key Strength and Gaps">
          <StrengthsGapsPanel
            strengths={strengths}
            gaps={weaknesses}
          />
        </AccordionItem>

        <AccordionItem id="report-recommendations" title="Recommendations">
          <RecommendationsPanel recommendations={data.candidate_recommendation} />
        </AccordionItem>
      </AccordionGroup>

      {/* Skill Verification section */}
      {skillAccuracy && skillAccuracy.length > 0 && (
        <div className="rounded-[16px] border border-[#edf0e8] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#1f2740] mb-6">
            Skill Verification Summary
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Skills list with dot indicators */}
            <div>
              <h3 className="text-sm font-bold text-[#1f2740] mb-4">
                Skills in this test
              </h3>
              <div className="flex flex-col gap-3">
                {skillAccuracy.map((skill) => (
                  <div
                    key={skill.skill}
                    className="flex items-center justify-between"
                  >
                    <span className="text-sm font-medium text-[#1f2740]">
                      {skill.skill}
                    </span>
                    <SkillLevelDots level={getSkillLevel(skill.accuracy_percent)} />
                  </div>
                ))}
              </div>
            </div>

            {/* Skills Indicator legend */}
            <div>
              <h3 className="text-sm font-bold text-[#1f2740] mb-4">
                Skills Indicator
              </h3>
              <SkillIndicatorLegend />
            </div>
          </div>
        </div>
      )}

      {/* Learning Timeline section */}
      <div>
        <h2 className="text-lg font-bold text-[#1f2740] mb-6">
          Your Personalized Learning Plan
        </h2>
        <LearningTimeline
          timeline={data.learning_timeline}
          improvementPlan={data.improvement_plan_30_day}
        />
      </div>
    </div>
  );
}
