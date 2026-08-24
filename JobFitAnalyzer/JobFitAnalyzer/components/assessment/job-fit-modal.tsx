"use client";

import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { ScoreCircle } from "@/components/ui/score-circle";
import { SkillLevelDots } from "@/components/ui/skill-level-dots";
import { Button } from "@/components/ui/button";
import type { AssessmentSubmitResponse, SkillLevel } from "@/types";

// ---------------------------------------------------------------------------
// JobFitModal — post-submission overlay (Screen 4)
// Left:  Overall Job Fit score circle + label + caption
// Right: Skills in this test with dot indicators
// Bottom: "Want to boost your score?" banner → View Learning Timeline
// ---------------------------------------------------------------------------

export interface JobFitModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: AssessmentSubmitResponse | null;
}

function getFitLabel(score: number): string {
  if (score >= 80) return "Good Job Fit";
  if (score >= 60) return "Moderate Fit";
  return "Needs Improvement";
}

function getFitCaption(score: number): string {
  if (score >= 80)
    return '"You are a good match for this role based on your combined technical and experiential profile."';
  if (score >= 60)
    return '"You have a reasonable match — strengthening a few areas will significantly improve your fit."';
  return '"Your profile has gaps for this role — review the learning timeline to build the required skills."';
}

function getSkillLevel(accuracyPercent: number): SkillLevel {
  if (accuracyPercent >= 80) return "good";
  if (accuracyPercent >= 50) return "normal";
  return "weak";
}

export function JobFitModal({ isOpen, onClose, result }: JobFitModalProps) {
  const router = useRouter();

  if (!result) return null;

  const score = Math.round(result.assessment_score);

  function handleViewTimeline() {
    onClose();
    router.push("/report/timeline");
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="max-w-2xl">
      <div className="flex flex-col gap-6">
        {/* Top section: two columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left: Score */}
          <div className="flex flex-col items-center text-center">
            <h3 className="text-base font-bold text-[#1f2740] mb-5 self-start">
              Overall Job Fit
            </h3>
            <ScoreCircle
              score={score}
              label={getFitLabel(score)}
              size={160}
            />
            <p className="text-xs text-[#6b7280] mt-3 leading-relaxed italic max-w-[240px]">
              {getFitCaption(score)}
            </p>
          </div>

          {/* Right: Skills in this test */}
          <div>
            <h3 className="text-base font-bold text-[#1f2740] mb-5">
              Skills in this test
            </h3>
            <div className="flex flex-col gap-3.5">
              {result.skill_wise_accuracy.map((skillItem) => (
                <div
                  key={skillItem.skill}
                  className="flex items-center justify-between"
                >
                  <span className="text-sm font-medium text-[#1f2740]">
                    {skillItem.skill}
                  </span>
                  <SkillLevelDots level={getSkillLevel(skillItem.accuracy_percent)} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom banner */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-[14px] bg-[#f5f8ed] border border-[#edf0e8] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#90B200]/20">
              <Sparkles className="h-5 w-5 text-[#90B200]" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#1f2740]">
                Want to boost your score?
              </p>
              <p className="text-xs text-[#6b7280]">
                Our AI generated a personalized preparation timeline
                based on your gaps.
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="default"
            onClick={handleViewTimeline}
            className="shrink-0 text-[#90B200] border-[#90B200] hover:bg-[#f5f8ed]"
            id="view-learning-timeline-button"
          >
            View Learning Timeline
          </Button>
        </div>
      </div>
    </Modal>
  );
}
