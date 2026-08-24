"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuestionCard } from "./question-card";
import { SkillIndicatorLegend } from "@/components/ui/skill-level-dots";
import type { AssessmentGenerateResponse, AssessmentSubmitPayload } from "@/types";

// ---------------------------------------------------------------------------
// SkillVerification — MCQ quiz (Screen 3)
// ---------------------------------------------------------------------------

export interface SkillVerificationProps {
  assessment: AssessmentGenerateResponse;
  onSubmit: (payload: AssessmentSubmitPayload) => void;
  isSubmitting: boolean;
}

export function SkillVerification({
  assessment,
  onSubmit,
  isSubmitting,
}: SkillVerificationProps) {
  const { questions, analysis_id } = assessment;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const currentQuestion = questions[currentIndex];
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === questions.length - 1;
  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === questions.length;
  const percentComplete = Math.round((answeredCount / (questions.length || 1)) * 100);

  function handleSelect(optionIndex: number) {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  }

  function handlePrevious() {
    if (!isFirst) setCurrentIndex((i) => i - 1);
  }

  function handleNext() {
    if (!isLast) setCurrentIndex((i) => i + 1);
  }

  function handleSubmit() {
    const formattedAnswers = Object.entries(answers).map(([question_id, selected_answer_index]) => ({
      question_id,
      selected_answer_index,
    }));

    onSubmit({
      analysis_id,
      answers: formattedAnswers,
    });
  }

  if (!currentQuestion) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 animate-fade-in">
      {/* ── Left column: Question ─────────────────────────────────── */}
      <div className="flex flex-col gap-6">
        {/* Question badge */}
        <span className="inline-flex items-center self-start rounded-full bg-[#f5f8ed] px-4 py-1.5 text-sm font-medium text-[#6b7280]">
          Question {currentIndex + 1} of {questions.length}
        </span>

        {/* Question card */}
        <div className="rounded-[16px] border border-[#edf0e8] bg-white p-6 md:p-8 shadow-sm">
          <QuestionCard
            key={currentQuestion.id}
            question={currentQuestion}
            selectedOption={answers[currentQuestion.id] ?? null}
            onSelect={handleSelect}
          />
        </div>

        {/* Navigation buttons */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="default"
            onClick={handlePrevious}
            disabled={isFirst}
            id="quiz-previous-button"
          >
            Previous
          </Button>

          {isLast ? (
            <Button
              size="default"
              onClick={handleSubmit}
              disabled={!allAnswered || isSubmitting}
              loading={isSubmitting}
              className="px-8"
              id="quiz-submit-button"
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </Button>
          ) : (
            <Button
              size="default"
              onClick={handleNext}
              className="px-8"
              id="quiz-next-button"
            >
              Next Question
            </Button>
          )}
        </div>
      </div>

      {/* ── Right column: Sidebar cards ───────────────────────────── */}
      <div className="flex flex-col gap-5">
        {/* Test Progress card */}
        <div className="rounded-[16px] border border-[#edf0e8] bg-white p-5 shadow-sm">
          <h3 className="text-base font-bold text-[#1f2740] mb-4">
            Test Progress
          </h3>

          {/* Answered count */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-[#90B200]">
              {answeredCount} / {questions.length} Answered
            </span>
            <span className="text-sm text-[#6b7280]">
              {percentComplete}% Complete
            </span>
          </div>

          {/* Progress bar */}
          <div className="h-2 w-full rounded-full bg-[#edf0e8] overflow-hidden mb-5">
            <div
              className="h-full rounded-full bg-[#90B200] transition-all duration-500 ease-out"
              style={{ width: `${percentComplete}%` }}
            />
          </div>

          {/* Status update */}
          <div className="border-t border-[#edf0e8] pt-4">
            <p className="text-xs font-medium text-[#6b7280] mb-1.5">
              Status Update
            </p>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#90B200] shrink-0" />
              <span className="text-xs text-[#6b7280]">
                AI Copilot is monitoring progress...
              </span>
            </div>
          </div>
        </div>

        {/* Skills Indicator card */}
        <div className="rounded-[16px] border border-[#edf0e8] bg-white p-5 shadow-sm">
          <h3 className="text-base font-bold text-[#1f2740] mb-4">
            Skills Indicator
          </h3>
          <SkillIndicatorLegend />
        </div>
      </div>
    </div>
  );
}
